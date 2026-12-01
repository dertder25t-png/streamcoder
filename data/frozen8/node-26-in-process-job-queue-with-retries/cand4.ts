import { Queue, WorkerOptions } from 'bull';
import { Job } from 'bull';

type JobProcessor<T> = (job: Job<T>) => Promise<void>;
type DeadLetterHandler<T> = (job: Job<T>, error: Error) => Promise<void>;

interface JobQueueStats {
  queued: number;
  active: number;
  completed: number;
  deadLettered: number;
}

export function createJobQueue<T>({
  concurrency,
  maxRetries,
  processor,
  onDeadLetter,
}: {
  concurrency: number;
  maxRetries: number;
  processor: JobProcessor<T>;
  onDeadLetter: DeadLetterHandler<T>;
}): {
  enqueue: (payload: T) => void;
  drain: () => Promise<void>;
  stats: () => JobQueueStats;
} {
  const queue = new Queue<T>('jobQueue', {
    concurrency,
    defaultJobOptions: {
      attempts: maxRetries,
      backoff: { type: 'exponential', delay: 1000 },
    },
  });

  queue.on('completed', () => {
    updateStats();
  });

  queue.on('failed', (job, error) => {
    onDeadLetter(job, error).catch((error) => {
      console.error('Failed to process dead letter handler', error);
    });
    updateStats();
  });

  queue.on('drained', () => {
    drainPromise?.resolve();
  });

  let drainPromise: { resolve: () => void } | null = null;

  function enqueue(payload: T) {
    queue.add(payload).catch((error) => {
      console.error('Failed to add job to queue', error);
    });
  }

  function drain(): Promise<void> {
    drainPromise = { resolve: () => {} };
    return queue.drain();
  }

  function stats(): JobQueueStats {
    const stats = queue.getJobCounts();
    return {
      queued: stats.queued,
      active: stats.active,
      completed: stats.completed,
      deadLettered: stats.failed,
    };
  }

  function updateStats() {
    const stats = queue.getJobCounts();
    console.log('Queue stats:', stats);
  }

  return {
    enqueue,
    drain,
    stats,
  };
}
