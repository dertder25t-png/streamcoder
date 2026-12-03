// Tricky edge cases:
// - What if enqueue is called after drain has started?
// - How to handle concurrency of 0 or negative values?
// - What if maxRetries is 0 or negative?
// - How to ensure stats are accurate during concurrent operations?

import { Queue, Worker, Job } from 'bull';

interface JobQueueOptions {
  concurrency: number;
  maxRetries: number;
  processor: (job: Job) => Promise<void>;
  onDeadLetter: (job: Job, error: unknown) => void;
}

export function createJobQueue(options: JobQueueOptions) {
  if (options.concurrency <= 0) {
    throw new Error('Concurrency must be greater than 0');
  }
  if (options.maxRetries < 0) {
    throw new Error('Max retries must be non-negative');
  }

  const queue = new Queue('jobQueue', {
    concurrency: options.concurrency,
    defaultJobOptions: {
      attempts: options.maxRetries + 1,
    },
  });

  queue.process(async (job) => {
    try {
      await options.processor(job);
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Job ${job.id} failed with error: ${error.message}`);
      } else {
        console.error(`Job ${job.id} failed with unknown error`);
      }
    }
  });

  queue.on('failed', (job, error) => {
    if (error instanceof Error) {
      console.error(`Job ${job.id} failed with error: ${error.message}`);
    } else {
      console.error(`Job ${job.id} failed with unknown error`);
    }
    options.onDeadLetter(job, error);
  });

  queue.on('completed', (job) => {
    console.log(`Job ${job.id} completed`);
  });

  queue.on('drained', () => {
    console.log('All jobs have been processed');
  });

  return {
    enqueue: (payload: any) => {
      return queue.add(payload);
    },
    drain: () => {
      return queue.drain();
    },
    stats: () => {
      return {
        queued: queue.countByType('waiting'),
        active: queue.countByType('active'),
        completed: queue.countByType('completed'),
        deadLettered: queue.countByType('failed'),
      };
    },
  };
}
