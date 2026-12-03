import { EventEmitter } from 'node:events';

interface Job {
  payload: unknown;
  retries: number;
  state: 'queued' | 'active' | 'completed' | 'deadLettered';
}

export interface JobQueueStats {
  queued: number;
  active: number;
  completed: number;
  deadLettered: number;
}

export interface JobQueueOptions {
  concurrency: number;
  maxRetries: number;
  processor: (payload: unknown) => Promise<void>;
  onDeadLetter: (job: Job, error: unknown) => void;
}

export class JobQueue {
  private readonly options: JobQueueOptions;
  private readonly jobs: Job[] = [];
  private readonly activeJobs: Set<Job> = new Set();
  private readonly eventEmitter = new EventEmitter();

  constructor(options: JobQueueOptions) {
    this.options = options;
  }

  public enqueue(payload: unknown): void {
    const job: Job = {
      payload,
      retries: 0,
      state: 'queued',
    };
    this.jobs.push(job);
    this.eventEmitter.emit('jobAdded', job);
    this.processNextJob();
  }

  public async drain(): Promise<void> {
    return new Promise((resolve) => {
      const checkDrain = () => {
        if (this.jobs.length === 0 && this.activeJobs.size === 0) {
          resolve();
        } else {
          setTimeout(checkDrain, 100);
        }
      };
      checkDrain();
    });
  }

  public stats(): JobQueueStats {
    return {
      queued: this.jobs.length,
      active: this.activeJobs.size,
      completed: this.jobs.filter((job) => job.state === 'completed').length,
      deadLettered: this.jobs.filter((job) => job.state === 'deadLettered').length,
    };
  }

  private async processNextJob(): Promise<void> {
    while (this.jobs.length > 0 && this.activeJobs.size < this.options.concurrency) {
      const job = this.jobs.shift()!;
      job.state = 'active';
      this.activeJobs.add(job);

      try {
        await this.options.processor(job.payload);
        job.state = 'completed';
      } catch (error) {
        if (error instanceof Error) {
          job.retries++;
          if (job.retries < this.options.maxRetries) {
            this.eventEmitter.emit('jobRetried', job);
            this.jobs.push(job);
            job.state = 'queued';
          } else {
            job.state = 'deadLettered';
            this.options.onDeadLetter(job, error);
          }
        } else {
          job.state = 'deadLettered';
          this.options.onDeadLetter(job, error);
        }
      } finally {
        this.activeJobs.delete(job);
        this.processNextJob();
      }
    }
  }
}
