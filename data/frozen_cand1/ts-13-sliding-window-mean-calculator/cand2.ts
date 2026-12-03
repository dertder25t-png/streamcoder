// Tricky edge cases:
// - When windowSize is 1, every value is a window of size 1, so the result should be the same as the input.
// - When values.length < windowSize, the function should return an empty array.
// - When windowSize is not a positive integer, the function should throw a RangeError.

// Boundary inputs:
// - windowSize = 1
// - windowSize = values.length
// - values.length = 0

// Cleanup requirements:
// - No additional cleanup required. The function does not modify any external state.

export function movingWindowMean(values: readonly number[], windowSize: number): number[] {
    if (!Number.isInteger(windowSize) || windowSize <= 0) {
        throw new RangeError('Window size must be a positive integer');
    }

    if (values.length < windowSize) {
        return [];
    }

    const result: number[] = [];
    let sum = 0;

    // Initialize the sum for the first window
    for (let i = 0; i < windowSize; i++) {
        sum += values[i];
    }
    result.push(sum / windowSize);

    // Slide the window across the array
    for (let i = windowSize; i < values.length; i++) {
        sum += values[i] - values[i - windowSize];
        result.push(sum / windowSize);
    }

    return result;
}
