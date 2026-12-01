import { Queue, Worker, QueueScheduler } from 'bull';
import { QueueOptions } from 'bull';

interface JobOptions {
  concurrency: number;
  maxRetries: number;
  processor: (job: any) => Promise<void>;
  onDeadLetter: (job: any, lastError: Error) => void;
}

interface JobStats {
  queued: number;
  active: number;
  completed: number;
  deadLettered: number;
}

export class JobQueue {
  private queue: Queue;
  private scheduler: QueueScheduler;
  private stats: JobStats;

  constructor(options: JobOptions) {
    const bullOptions: QueueOptions = {
      concurrency: options.concurrency,
      defaultJobOptions: {
        attempts: options.maxRetries + 1,
      },
    };

    this.queue = new Queue('jobs', bullOptions);
    this.scheduler = new QueueScheduler('jobs');
    this.stats = {
      queued: 0,
      active: 0,
      completed: 0,
      deadLettered: 0,
    };

    this.queue.on('completed', () => {
      this.stats.completed++;
    });

    this.queue.on('failed', (job, err) => {
      if (job.attemptsMade > options.maxRetries) {
        this.stats.deadLettered++;
        options.onDeadLetter(job.data, err);
      }
    });

    this.queue.on('active', () => {
      this.stats.active++;
    });

    this.queue.on('global:completed', () => {
      this.stats.active--;
    });

    this.queue.on('global:failed', (job, err) => {
      if (job.attemptsMade > options.maxRetries) {
        this.stats.active--;
      } else {
        this.stats.active--;
      }
    });
  }

  enqueue(payload: any): void {
    this.queue.add(payload);
  }

  async drain(): Promise<void> {
    await this.queue.drain();
  }

  stats(): JobStats {
    return {
      queued: this.queue.countByType('waiting') + this.queue.countByType('delayed'),
      active: this.queue.countByType('active'),
      completed: this.stats.completed,
      deadLettered: this.stats.deadLettered,
    };
  }
}
