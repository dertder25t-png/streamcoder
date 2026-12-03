// Tricky edge cases:
// - Empty array should return an empty array.
// - Array with all equal values should map to targetMin.
// - Passing NaN or Infinity should throw a RangeError.
// - targetMin > targetMax should throw a RangeError.

import { isFinite, isSafeInteger } from 'node:util';

export function normalizeScores(values: readonly number[], targetMin: number = 0, targetMax: number = 1): number[] {
    if (!values.length) return [];

    let minVal: number | undefined = undefined;
    let maxVal: number | undefined = undefined;

    for (const value of values) {
        if (!isFinite(value)) {
            throw new RangeError('Values must be finite numbers.');
        }
        if (isSafeInteger(value)) {
            if (minVal === undefined || value < minVal) minVal = value;
            if (maxVal === undefined || value > maxVal) maxVal = value;
        }
    }

    if (minVal === undefined || maxVal === undefined || minVal === maxVal || targetMin > targetMax) {
        throw new RangeError('Invalid input range.');
    }

    return values.map(value => {
        const normalized = ((value - minVal) / (maxVal - minVal)) * (targetMax - targetMin) + targetMin;
        return isFinite(normalized) ? normalized : targetMin;
    });
}
