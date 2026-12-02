export function movingWindowMean(values: readonly number[], windowSize: number): number[] {
    if (!Number.isInteger(windowSize) || windowSize <= 0) {
        throw new RangeError('windowSize must be a positive integer');
    }
    if (values.length < windowSize) {
        return [];
    }

    const result: number[] = [];
    let windowSum = 0;
    let windowStart = 0;

    for (let windowEnd = 0; windowEnd < values.length; windowEnd++) {
        windowSum += values[windowEnd];

        if (windowEnd - windowStart + 1 === windowSize) {
            result.push(windowSum / windowSize);
            windowSum -= values[windowStart];
            windowStart++;
        }
    }

    return result;
}
