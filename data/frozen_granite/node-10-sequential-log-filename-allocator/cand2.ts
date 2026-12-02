import * as fs from "node:fs";
import * as path from "node:path";

async function readDirFiles(dirPath: string): Promise<string[]> {
  try {
    const data = await fs.readdir(dirPath, { withFileTypes: true });
    const files: string[] = [];
    for (const entry of data) {
      if (entry.isFile()) files.push(entry.name);
    }
    return files;
  } catch (err) {
    // Propagate error; caller will handle Promise rejection
    throw err;
  }
}

export async function nextLogFilePath(dirPath: string, dateStr: string): Promise<string> {
  const files = await readDirFiles(dirPath);
  let maxSeq = 0;

  const prefix = `app-${dateStr}-`;
  const patternEnd = ".log";
  const baseNameStart = prefix.length;
  const patternLength = prefix.length + patternEnd.length;

  for (const file of files) {
    if (file.endsWith(patternEnd)) {
      const middle = file.slice(baseNameStart, file.length - patternEnd.length);
      if (middle.startsWith("0") && middle.length > 1) continue; // skip leading zeros like "01"
      const numMatch = middle.match(/^(\d+)/);
      if (numMatch) {
        const num = Number(numMatch[1]);
        if (!isNaN(num) && num > maxSeq) {
          maxSeq = num;
        }
      }
    }
  }

  return `app-${dateStr}-${maxSeq + 1}.log`;
}
