import { Queue, Worker, QueueAddOptions } from 'bullmq';
import { QueueEvents } from 'bullmq';
import { QueueScheduler } from 'bullmq';
import { QueueRunner } from 'bullmq';

// Tricky edge cases:
// - What if the processor throws an error that is not an instance of Error?
// - What if enqueue is called while the queue is being drained?
// - What if the concurrency is set to a negative number or zero?
// - How should the stats be updated when a job is retried?

export interface JobQueueOptions {
  concurrency: number;
  maxRetries: number;
  processor: (job: Job) => Promise<void>;
  onDeadLetter: (job: Job, error: Error) => void;
}

export class JobQueue {
  private queue: Queue;
  private worker: Worker;
  private stats: { queued: number; active: number; completed: number; deadLettered: number };

  constructor(options: JobQueueOptions) {
    if (options.concurrency <= 0) {
      throw new Error('Concurrency must be a positive number');
    }

    this.queue = new Queue('jobQueue', {
      connection: { port: parseInt(process.env.REDIS_PORT || '6379', 10) },
    });

    this.worker = new Worker('jobQueue', async (job) => {
      try {
        await options.processor(job);
        job.log('Job completed successfully');
      } catch (error: unknown) {
        if (error instanceof Error) {
          job.log(`Job failed with error: ${error.message}`);
          if (job.attemptsMade < options.maxRetries) {
            job.log(`Retrying job... (${job.attemptsMade}/${options.maxRetries})`);
            return job.retry();
          } else {
            job.log('Job reached max retries, moving to dead letter queue');
            await options.onDeadLetter(job, error);
            job.log('Job dead lettered');
          }
        } else {
          job.log('Job failed with unknown error');
          await options.onDeadLetter(job, new Error('Unknown error'));
        }
      }
    }, {
      concurrency: options.concurrency,
    });

    this.stats = {
      queued: 0,
      active: 0,
      completed: 0,
      deadLettered: 0,
    };

    this.queue.on('completed', (job) => {
      this.stats.completed++;
    });

    this.queue.on('failed', (job, err) => {
      this.stats.active--;
    });

    this.queue.on('active', (job) => {
      this.stats.active++;
    });

    this.queue.on('drained', () => {
      this.stats.queued = 0;
    });
  }

  public enqueue(payload: unknown, options?: QueueAddOptions): Promise<Job> {
    this.stats.queued++;
    return this.queue.add('job', payload, options);
  }

  public async drain(): Promise<void> {
    await this.queue.drain();
    await this.worker.close();
  }

  public stats(): { queued: number; active: number; completed: number; deadLettered: number } {
    return this.stats;
  }
}
