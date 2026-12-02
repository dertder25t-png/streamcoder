type Branded<T, Brand> = T & { _brand: Brand };

type Money<C extends string> = Branded<{ readonly minorUnits: number; readonly currency: C }, 'Money'>;

function money(minorUnits: number, currency: string): Money<typeof currency> {
    if (!Number.isInteger(minorUnits)) {
        throw new RangeError('minorUnits must be an integer');
    }
    return { minorUnits, currency } as Money<typeof currency>;
}

function addMoney<C extends string>(a: Money<C>, b: Money<C>): Money<C> {
    if (a.currency !== b.currency) {
        throw new Error('Currencies must match');
    }
    return money(a.minorUnits + b.minorUnits, a.currency);
}

function allocateMoney<C extends string>(total: Money<C>, ratios: readonly number[]): Money<C>[] {
    const totalCents = total.minorUnits;
    const sumRatios = ratios.reduce((acc, ratio) => acc + ratio, 0);
    if (sumRatios <= 0) {
        throw new RangeError('Ratios must be positive and sum to a positive number');
    }

    const shares = ratios.map((ratio, index) => {
        const base = Math.floor(totalCents * ratio / sumRatios);
        return base + (index < totalCents % sumRatios ? 1 : 0);
    });

    return shares.map((minorUnits, index) => money(minorUnits, total.currency));
}

export { Money, money, addMoney, allocateMoney };
