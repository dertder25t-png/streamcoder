import { Queue, Worker, QueueAddOptions } from 'bullmq';
import { Queue as BullQueue, Worker as BullWorker } from 'bull';

interface JobOptions {
  concurrency: number;
  maxRetries: number;
  processor: (job: any) => Promise<void>;
  onDeadLetter: (job: any, error: unknown) => void;
}

interface JobStats {
  queued: number;
  active: number;
  completed: number;
  deadLettered: number;
}

export function createJobQueue({ concurrency, maxRetries, processor, onDeadLetter }: JobOptions): {
  enqueue: (payload: any) => Promise<void>;
  drain: () => Promise<void>;
  stats: () => JobStats;
} {
  const queue = new BullQueue('jobs');
  const worker = new BullWorker('jobs', async (job) => {
    let retries = 0;
    while (retries <= maxRetries) {
      try {
        await processor(job.data);
        job.remove();
        return;
      } catch (error) {
        if (error instanceof Error) {
          retries++;
          if (retries > maxRetries) {
            onDeadLetter(job.data, error);
            job.remove();
            return;
          }
        }
      }
    }
  }, { concurrency });

  worker.on('completed', () => {
    stats.completed++;
  });

  worker.on('failed', () => {
    stats.deadLettered++;
  });

  worker.on('drained', () => {
    stats.active = 0;
  });

  const stats: JobStats = {
    queued: 0,
    active: 0,
    completed: 0,
    deadLettered: 0,
  };

  return {
    enqueue: async (payload: any) => {
      const jobOptions: QueueAddOptions = { attempts: maxRetries + 1 };
      await queue.add('job', payload, jobOptions);
      stats.queued++;
    },
    drain: async () => {
      await worker.drain();
      stats.queued = 0;
      stats.active = 0;
      stats.completed = 0;
      stats.deadLettered = 0;
    },
    stats: () => ({ ...stats }),
  };
}
