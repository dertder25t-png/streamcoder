type Money<C extends string> = Readonly<{ minorUnits: number; currency: C }>;

function money<C extends string>(minorUnits: number, currency: C): Money<C> {
    if (!Number.isInteger(minorUnits)) {
        throw new RangeError("minorUnits must be an integer");
    }
    return { minorUnits, currency };
}

function addMoney<C extends string>(a: Money<C>, b: Money<C>): Money<C> {
    if (a.currency !== b.currency) {
        throw new Error("Cannot add Money of different currencies");
    }
    return money(a.minorUnits + b.minorUnits, a.currency);
}

function allocateMoney<C extends string>(total: Money<C>, ratios: readonly number[]): Money<C>[] {
    const sumOfRatios = ratios.reduce((acc, ratio) => acc + ratio, 0);
    if (sumOfRatios <= 0 || ratios.some(ratio => ratio < 0)) {
        throw new RangeError("Ratios must be positive and non-zero");
    }

    const totalMinorUnits = total.minorUnits;
    const baseShare = Math.floor(totalMinorUnits * 100 / sumOfRatios);
    const remainder = totalMinorUnits * 100 - baseShare * sumOfRatios;

    const shares = ratios.map((ratio, index) => {
        const share = baseShare * ratio + (index < remainder ? 1 : 0);
        return money(share, total.currency);
    });

    const totalAllocated = shares.reduce((acc, share) => acc + share.minorUnits, 0);
    if (totalAllocated !== totalMinorUnits) {
        throw new Error("Total allocated does not match total minor units");
    }

    return shares;
}
