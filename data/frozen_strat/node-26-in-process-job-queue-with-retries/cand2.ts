import { Queue, Worker } from 'bull';

interface Job {
  payload: any;
  retries: number;
  deadLettered: boolean;
}

interface JobQueueOptions {
  concurrency: number;
  maxRetries: number;
  processor: (job: Job) => Promise<void>;
  onDeadLetter: (job: Job, error: unknown) => void;
}

export function createJobQueue(options: JobQueueOptions) {
  const { concurrency, maxRetries, processor, onDeadLetter } = options;
  const queue = new Queue('jobQueue', {
    concurrency,
    defaultJobOptions: { attempts: maxRetries },
  });

  queue.process(async (job) => {
    try {
      await processor({ payload: job.data, retries: job.attempts, deadLettered: false });
      job.remove();
    } catch (error) {
      if (error instanceof Error) {
        job.log(`Job failed: ${error.name}, ${error.message}`);
      } else {
        job.log(`Job failed: ${error}`);
      }
      job.retry();
    }
  });

  queue.on('failed', (job, error) => {
    if (error instanceof Error) {
      job.log(`Job dead-lettered: ${error.name}, ${error.message}`);
    } else {
      job.log(`Job dead-lettered: ${error}`);
    }
    onDeadLetter({ payload: job.data, retries: job.attempts, deadLettered: true }, error);
  });

  async function enqueue(payload: any) {
    await queue.add({ payload });
  }

  async function drain() {
    return new Promise((resolve, reject) => {
      queue.drain(() => resolve());
      queue.on('error', (error) => reject(error));
    });
  }

  function stats() {
    const stats = queue.getStats();
    return {
      queued: stats.queued,
      active: stats.active,
      completed: stats.completed,
      deadLettered: stats.failed,
    };
  }

  return {
    enqueue,
    drain,
    stats,
  };
}
