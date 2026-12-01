function normalizeScores(values: readonly number[], targetMin: number = 0, targetMax: number = 1): number[] {
    if (values.length === 0) return [];

    let min = Math.min(...values);
    let max = Math.max(...values);

    if (isNaN(min) || isNaN(max) || min === max || targetMin > targetMax) {
        throw new RangeError('Invalid input values');
    }

    return values.map(value => 
        (value - min) / (max - min) * (targetMax - targetMin) + targetMin
    );
}

export { normalizeScores };
