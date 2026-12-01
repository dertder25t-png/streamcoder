import { Queue, Worker, Job, QueueEvents } from 'bull';
import { EventEmitter } from 'events';

interface JobQueueOptions {
  concurrency: number;
  maxRetries: number;
  processor: (job: Job) => Promise<void>;
  onDeadLetter: (job: Job, error: Error) => void;
}

interface JobQueueStats {
  queued: number;
  active: number;
  completed: number;
  deadLettered: number;
}

export class JobQueue {
  private queue: Queue;
  private events: EventEmitter;

  constructor(options: JobQueueOptions) {
    this.queue = new Queue('default', {
      concurrency: options.concurrency,
      redis: {
        port: 6379,
        host: '127.0.0.1',
      },
    });

    this.events = new EventEmitter();

    this.queue.process(options.maxRetries + 1, async (job) => {
      try {
        await options.processor(job);
        job.remove();
      } catch (error) {
        if (job.attemptsMade < options.maxRetries + 1) {
          job.retry();
        } else {
          options.onDeadLetter(job, error);
          job.remove();
        }
      }
    });

    this.queue.on(QueueEvents.completed, () => {
      this.updateStats();
    });

    this.queue.on(QueueEvents.failed, () => {
      this.updateStats();
    });

    this.queue.on(QueueEvents.removed, () => {
      this.updateStats();
    });
  }

  public enqueue(payload: any): void {
    this.queue.add(payload);
  }

  public async drain(): Promise<void> {
    await this.queue.drain();
  }

  public stats(): JobQueueStats {
    const stats = this.queue.getStats() as { completed: number, failed: number, waiting: number, active: number };
    return {
      queued: stats.waiting,
      active: stats.active,
      completed: stats.completed,
      deadLettered: stats.failed,
    };
  }

  private updateStats(): void {
    this.events.emit('stats', this.stats());
  }

  public on(event: 'stats', listener: (stats: JobQueueStats) => void): void {
    this.events.on(event, listener);
  }

  public off(event: 'stats', listener: (stats: JobQueueStats) => void): void {
    this.events.off(event, listener);
  }
}
