import { Queue, Worker, QueueAddOptions, QueueOptions, JobOptions } from 'bull';

interface JobInfo {
  retries: number;
  lastError: Error | null;
}

interface JobWithInfo<T> extends Job<T> {
  data: T & JobInfo;
}

function createJobQueue<T>({
  concurrency,
  maxRetries,
  processor,
  onDeadLetter,
}: {
  concurrency: number;
  maxRetries: number;
  processor: (job: JobWithInfo<T>) => Promise<void>;
  onDeadLetter: (job: JobWithInfo<T>, error: Error) => void;
}) {
  const queue = new Queue<T>('jobQueue', {
    concurrency,
    defaultJobOptions: {
      removeOnComplete: true,
      removeOnFail: { count: maxRetries },
    },
  });

  queue.process(async (job) => {
    try {
      await processor(job as JobWithInfo<T>);
    } catch (error) {
      job.data.retries++;
      job.data.lastError = error;
      await job.save();
    }
  });

  queue.on('failed', (job, error) => {
    if (job.data.retries < maxRetries) {
      job.delay(1000); // Retry after 1 second
    } else {
      onDeadLetter(job as JobWithInfo<T>, error);
    }
  });

  function enqueue(payload: T, options: QueueAddOptions = {}): Promise<JobWithInfo<T>> {
    return queue.add(
      {
        ...payload,
        retries: 0,
        lastError: null,
      },
      options
    );
  }

  async function drain(): Promise<void> {
    await queue.drain();
  }

  function stats(): { queued: number; active: number; completed: number; deadLettered: number } {
    return {
      queued: queue.getWaitingCount(),
      active: queue.getActiveCount(),
      completed: queue.getCompletedCount(),
      deadLettered: queue.getFailedCount(),
    };
  }

  return {
    enqueue,
    drain,
    stats,
  };
}

export { createJobQueue };
