import { Readable } from 'node:stream';

export async function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
    let bytes = 0;
    let lines = 0;
    let chunk = '';

    for await (const chunk of readable) {
        bytes += chunk.length;
        chunk = chunk.toString();
        lines += (chunk.match(/\n/g) || []).length;
    }

    // Count the last line if it doesn't end with a newline
    if (chunk) {
        lines += 1;
    }

    return { bytes, lines };
}
