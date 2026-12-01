import { Readable } from 'node:stream';

export async function measureStream(readable: Readable): Promise<{ bytes: number; lines: number }> {
    let bytes = 0;
    let lines = 0;
    let buffer = '';

    for await (const chunk of readable) {
        buffer += chunk.toString('utf-8');
        bytes += chunk.length;

        const lineBreaks = buffer.split('\n');
        lines += lineBreaks.length - 1;
        buffer = lineBreaks.pop() ?? '';
    }

    lines += buffer.split('\n').length - 1;

    return { bytes, lines };
}
