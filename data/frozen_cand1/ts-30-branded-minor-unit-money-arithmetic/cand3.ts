// Branded type for Money with a specific currency
type Money<C extends string> = { readonly minorUnits: number; readonly currency: C };

// Function to create a Money object with validation
function money<C extends string>(minorUnits: number, currency: C): Money<C> {
    if (!Number.isInteger(minorUnits)) {
        throw new RangeError('minorUnits must be an integer');
    }
    return { minorUnits, currency } as Money<C>;
}

// Function to add two Money objects of the same currency
function addMoney<C extends string>(a: Money<C>, b: Money<C>): Money<C> {
    if (a.currency !== b.currency) {
        throw new Error('Currencies must match');
    }
    return money(a.minorUnits + b.minorUnits, a.currency);
}

// Function to allocate a Money object across given ratios
function allocateMoney<C extends string>(total: Money<C>, ratios: readonly number[]): Money<C>[] {
    if (ratios.some(ratio => ratio <= 0)) {
        throw new RangeError('Ratios must be positive');
    }
    const totalMinorUnits = total.minorUnits;
    const sumOfRatios = ratios.reduce((acc, ratio) => acc + ratio, 0);
    const baseShare = Math.floor(totalMinorUnits * 100 / sumOfRatios); // Convert to pennies for precision
    const result: Money<C>[] = [];
    let remainingMinorUnits = totalMinorUnits;
    let remainingShares = ratios.length;

    for (let i = 0; i < ratios.length; i++) {
        const share = baseShare * ratios[i] + (i < remainingShares);
        result.push(money(share, total.currency));
        remainingMinorUnits -= share;
        remainingShares--;
    }

    if (remainingMinorUnits !== 0) {
        throw new Error('Failed to allocate all minor units');
    }

    return result;
}

// Export the named functions
export { money, addMoney, allocateMoney };
