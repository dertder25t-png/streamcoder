import { cloneDeep } from 'lodash';

export function fillMissingHours(points: readonly { hourMs: number; value: number }[], fillValue: number = 0): { hourMs: number; value: number }[] {
    if (points.length <= 1) {
        return cloneDeep(points);
    }

    const result: { hourMs: number; value: number }[] = [];
    let currentPointIndex = 0;

    for (let time = points[0].hourMs; time <= points[points.length - 1].hourMs; time += 3600000) {
        if (points[currentPointIndex].hourMs === time) {
            result.push(points[currentPointIndex]);
            currentPointIndex++;
        } else {
            result.push({ hourMs: time, value: fillValue });
        }
    }

    return result;
}
