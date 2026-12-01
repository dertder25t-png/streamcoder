type Job = {
  payload: unknown;
  retries: number;
};

type JobQueueOptions = {
  concurrency: number;
  maxRetries: number;
  processor: (job: Job) => Promise<void>;
  onDeadLetter: (job: Job, lastError: Error) => void;
};

class JobQueue {
  private concurrency: number;
  private maxRetries: number;
  private processor: (job: Job) => Promise<void>;
  private onDeadLetter: (job: Job, lastError: Error) => void;
  private jobs: Job[];
  private inFlight: Set<Job>;
  private completed: Set<Job>;
  private deadLettered: Set<Job>;

  constructor(options: JobQueueOptions) {
    this.concurrency = options.concurrency;
    this.maxRetries = options.maxRetries;
    this.processor = options.processor;
    this.onDeadLetter = options.onDeadLetter;
    this.jobs = [];
    this.inFlight = new Set();
    this.completed = new Set();
    this.deadLettered = new Set();
  }

  enqueue(payload: unknown): void {
    this.jobs.push({ payload, retries: 0 });
    this._process();
  }

  async drain(): Promise<void> {
    while (this.inFlight.size > 0 || this.jobs.length > 0) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  stats(): { queued: number; active: number; completed: number; deadLettered: number } {
    return {
      queued: this.jobs.length,
      active: this.inFlight.size,
      completed: this.completed.size,
      deadLettered: this.deadLettered.size,
    };
  }

  private async _process(): Promise<void> {
    while (this.inFlight.size < this.concurrency && this.jobs.length > 0) {
      const job = this.jobs.shift()!;
      this.inFlight.add(job);
      this._processJob(job);
    }
  }

  private async _processJob(job: Job): Promise<void> {
    try {
      await this.processor(job);
      this.inFlight.delete(job);
      this.completed.add(job);
    } catch (error: unknown) {
      if (job.retries < this.maxRetries) {
        job.retries++;
        this.jobs.push(job);
      } else {
        this.inFlight.delete(job);
        this.deadLettered.add(job);
        if (this.onDeadLetter) {
          this.onDeadLetter(job, error as Error);
        }
      }
    }
  }
}

export { JobQueue };
