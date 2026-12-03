// Tricky edge cases:
// - What if concurrency is 0 or negative?
// - What if maxRetries is 0 or negative?
// - How do we handle the case where a job's processor throws an error?
// - What happens if onDeadLetter itself throws an error?

// Boundary inputs:
// - Enqueue with null or undefined payload
// - Enqueue with a payload that makes the processor throw an error
// - Enqueue with a payload that makes the processor succeed
// - Draining when no jobs are queued or in-flight
// - Stats when no jobs have been processed

// Cleanup requirements:
// - Ensure that all in-flight jobs are completed or dead-lettered before drain resolves
// - Ensure that job retry counts are correctly tracked and reset after successful processing
// - Ensure that the deadLetter function is called with the last error for each failed job

import { Queue, QueueAddOptions } from 'bull';

interface JobQueueOptions {
  concurrency: number;
  maxRetries: number;
  processor: (payload: unknown) => Promise<void>;
  onDeadLetter: (job: unknown, lastError: unknown) => void;
}

interface JobQueueStats {
  queued: number;
  active: number;
  completed: number;
  deadLettered: number;
}

export function createJobQueue(options: JobQueueOptions): {
  enqueue: (payload: unknown) => void;
  drain: () => Promise<void>;
  stats: () => JobQueueStats;
} {
  if (options.concurrency <= 0 || options.maxRetries < 0) {
    throw new Error('Invalid options');
  }

  const queue = new Queue('jobQueue', {
    concurrency: options.concurrency,
    defaultJobOptions: {
      attempts: options.maxRetries + 1,
    },
  });

  queue.process(async (job, done) => {
    try {
      await options.processor(job.data);
      done();
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Job ${job.id} failed with error: ${error.message}`);
      } else {
        console.error(`Job ${job.id} failed with unknown error`);
      }
      done(error);
    }
  });

  queue.on('completed', () => {
    updateStats('completed');
  });

  queue.on('failed', () => {
    updateStats('deadLettered');
  });

  queue.on('drained', () => {
    updateStats('completed');
  });

  let stats: JobQueueStats = {
    queued: 0,
    active: 0,
    completed: 0,
    deadLettered: 0,
  };

  function updateStats(type: 'queued' | 'active' | 'completed' | 'deadLettered') {
    switch (type) {
      case 'queued':
        stats.queued = queue.getWaitingCount() + queue.getActiveCount();
        break;
      case 'active':
        stats.active = queue.getActiveCount();
        break;
      case 'completed':
        stats.completed += queue.getCompletedCount();
        break;
      case 'deadLettered':
        stats.deadLettered += queue.getFailedCount();
        break;
    }
  }

  const enqueue = (payload: unknown) => {
    queue.add(payload, { removeOnComplete: true } as QueueAddOptions);
    updateStats('queued');
  };

  const drain = () => {
    return new Promise((resolve) => {
      queue.drain(() => {
        resolve();
      });
    });
  };

  const statsFn = () => {
    return {
      queued: stats.queued,
      active: stats.active,
      completed: stats.completed,
      deadLettered: stats.deadLettered,
    };
  };

  return {
    enqueue,
    drain,
    stats: statsFn,
  };
}
