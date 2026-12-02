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
      queued: this.jobs.filter((j) => j.state === 'queued').length,
      active: this.activeJobs.size,
      completed: this.jobs.filter((j) => j.state === 'completed').length,
      deadLettered: this.jobs.filter((j) => j.state === 'deadLettered').length,
    };
  }

  private async processNextJob(): Promise<void> {
    while (this.activeJobs.size < this.options.concurrency && this.jobs.length > 0) {
      const job = this.jobs.shift()!;
      job.state = 'active';
      this.activeJobs.add(job);

      const processJob = async () => {
        try {
          await this.options.processor(job.payload);
          job.state = 'completed';
          this.eventEmitter.emit('jobCompleted', job);
        } catch (error: unknown) {
          if (error instanceof Error) {
            if (job.retries < this.options.maxRetries) {
              job.retries++;
              job.state = 'queued';
              this.jobs.push(job);
              this.eventEmitter.emit('jobRetried', job);
            } else {
              job.state = 'deadLettered';
              this.options.onDeadLetter(job, error);
              this.eventEmitter.emit('jobDeadLettered', job);
            }
          }
        } finally {
          this.activeJobs.delete(job);
          this.processNextJob();
        }
      };

      processJob();
    }
  }
}
