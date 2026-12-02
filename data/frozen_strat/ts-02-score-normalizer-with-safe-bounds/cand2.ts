function normalizeScores(values: readonly number[], targetMin: number = 0, targetMax: number = 1): number[] {
    if (targetMin > targetMax) {
        throw new RangeError("targetMin must be less than or equal to targetMax");
    }

    const finiteValues = values.filter(value => Number.isFinite(value));
    if (finiteValues.length === 0) {
        return [];
    }

    const inputMin = Math.min(...finiteValues);
    const inputMax = Math.max(...finiteValues);
    if (inputMin === inputMax) {
        return Array(values.length).fill(targetMin);
    }

    return values.map(value => {
        if (!Number.isFinite(value)) {
            throw new RangeError("Array contains non-finite values");
        }
        return (value - inputMin) / (inputMax - inputMin) * (targetMax - targetMin) + targetMin;
    });
}

export { normalizeScores };
