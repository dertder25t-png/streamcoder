import { strict as assert } from 'assert';

/**
 * Computes the moving window mean for each contiguous window of length windowSize.
 * @param values - The array of numbers to compute the moving window mean for.
 * @param windowSize - The size of the moving window.
 * @returns An array of moving window means.
 * @throws RangeError if windowSize is not a positive integer.
 */
export function movingWindowMean(values: readonly number[], windowSize: number): number[] {
  assert(windowSize > 0, 'windowSize must be a positive integer');
  const result: number[] = [];

  if (values.length < windowSize) {
    return result;
  }

  let windowSum = 0;
  for (let i = 0; i < windowSize; i++) {
    windowSum += values[i];
  }
  result.push(windowSum / windowSize);

  for (let i = windowSize; i < values.length; i++) {
    windowSum += values[i] - values[i - windowSize];
    result.push(windowSum / windowSize);
  }

  return result;
}
