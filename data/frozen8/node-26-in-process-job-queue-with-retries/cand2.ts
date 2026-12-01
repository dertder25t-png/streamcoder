import { Queue, Worker } from 'bullmq';

interface JobPayload {
  id: string;
  payload: any;
}

interface JobStats {
  queued: number;
  active: number;
  completed: number;
  deadLettered: number;
}

interface CreateJobQueueOptions {
  concurrency: number;
  maxRetries: number;
  processor: (job: Job) => Promise<void>;
  onDeadLetter: (job: Job, error: Error) => void;
}

export class Job {
  private static nextId = 0;

  public readonly id: string;
  public readonly payload: any;

  constructor(payload: any) {
    this.id = Job.nextId.toString();
    Job.nextId++;
    this.payload = payload;
  }
}

export function createJobQueue(options: CreateJobQueueOptions): {
  enqueue: (payload: any) => Job;
  drain: () => Promise<void>;
  stats: () => JobStats;
} {
  const { concurrency, maxRetries, processor, onDeadLetter } = options;
  const queue = new Queue('myQueue');
  const worker = new Worker('myQueue', async (job) => {
    let attempt = 0;
    while (attempt <= maxRetries) {
      try {
        await processor(job);
        await job.remove();
        return;
      } catch (error) {
        attempt++;
        if (attempt > maxRetries) {
          await onDeadLetter(job, error);
          await job.remove();
        } else {
          await job.update({ attempts: attempt });
        }
      }
    }
  }, { concurrency });

  return {
    enqueue: (payload: any): Job => {
      const job = new Job(payload);
      queue.add(job.id, payload);
      return job;
    },
    drain: (): Promise<void> => {
      return new Promise((resolve, reject) => {
        queue.on('drained', resolve);
        queue.on('failed', (job, error) => {
          reject(error);
        });
      });
    },
    stats: (): JobStats => {
      const jobCounts = queue.getJobCounts();
      return {
        queued: jobCounts.queued,
        active: jobCounts.active,
        completed: jobCounts.completed,
        deadLettered: jobCounts.failed,
      };
    },
  };
}
