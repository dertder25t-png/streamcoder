// Tricky edge cases:
// - Empty array or single-point array should return a shallow copy without throwing.
// - Missing 3,600,000 ms intervals should be filled with fillValue (default 0).
// - Original point values should never be overwritten, and the input array should not be mutated.

export function fillMissingHours(points: readonly { hourMs: number; value: number }[], fillValue: number = 0): { hourMs: number; value: number }[] {
    if (points.length <= 1) {
        return [...points];
    }

    const result: { hourMs: number; value: number }[] = [];
    let currentPointIndex = 0;

    for (let hourMs = points[0].hourMs; hourMs <= points[points.length - 1].hourMs; hourMs += 3600000) {
        if (currentPointIndex < points.length && points[currentPointIndex].hourMs === hourMs) {
            result.push(points[currentPointIndex]);
            currentPointIndex++;
        } else {
            result.push({ hourMs, value: fillValue });
        }
    }

    return result;
}
