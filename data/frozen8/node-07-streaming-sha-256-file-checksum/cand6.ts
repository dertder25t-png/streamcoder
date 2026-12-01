import * as crypto from 'crypto';
import * as fs from 'fs';
import { promisify } from 'util';

const pipeline = promisify(fs.pipeline);

export async function hashFileStream(filePath: string): Promise<string> {
  const hash = crypto.createHash('sha256');
  try {
    await pipeline(fs.createReadStream(filePath), hash);
    return hash.digest('hex');
  } catch (error) {
    throw error;
  }
}
