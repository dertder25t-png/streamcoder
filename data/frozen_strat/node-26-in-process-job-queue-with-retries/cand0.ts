import { Queue, Worker, Job } from 'bull';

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
    defaultJobOptions: {
      attempts: maxRetries,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
    },
  });

  queue.process(async (job) => {
    try {
      await processor(job);
      job.remove();
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Job ${job.id} failed: ${error.name} - ${error.message}`);
      } else {
        console.error(`Job ${job.id} failed with unknown error`);
      }
      job.retry();
    }
  });

  queue.on('failed', (job, error) => {
    if (error instanceof Error) {
      console.error(`Job ${job.id} permanently failed: ${error.name} - ${error.message}`);
    } else {
      console.error(`Job ${job.id} permanently failed with unknown error`);
    }
    onDeadLetter(job, error);
  });

  queue.on('completed', (job) => {
    console.log(`Job ${job.id} completed`);
  });

  queue.on('drained', () => {
    console.log('All jobs have been processed');
  });

  return {
    enqueue: (payload: any) => {
      queue.add(payload);
    },
    drain: () => {
      return new Promise((resolve) => {
        queue.drain(() => {
          resolve();
        });
      });
    },
    stats: () => {
      const stats = queue.getGlobalStats();
      return {
        queued: stats.waiting,
        active: stats.active,
        completed: stats.completed,
        deadLettered: stats.failed,
      };
    },
  };
}
