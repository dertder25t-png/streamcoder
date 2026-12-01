type Currency = string;

interface Money<C extends Currency> {
    readonly minorUnits: number;
    readonly currency: C;
}

function money<C extends Currency>(minorUnits: number, currency: C): Money<C> {
    if (!Number.isInteger(minorUnits)) {
        throw new RangeError("minorUnits must be an integer");
    }
    return { minorUnits, currency };
}

function addMoney<C extends Currency>(a: Money<C>, b: Money<C>): Money<C> {
    if (a.currency !== b.currency) {
        throw new Error("Cannot add Money of different currencies");
    }
    return money(a.minorUnits + b.minorUnits, a.currency);
}

function allocateMoney<C extends Currency>(total: Money<C>, ratios: readonly number[]): Money<C>[] {
    if (ratios.some(ratio => ratio <= 0)) {
        throw new RangeError("Ratios must be positive");
    }
    const sumOfRatios = ratios.reduce((acc, ratio) => acc + ratio, 0);
    const perShare = Math.floor(total.minorUnits * 100 / sumOfRatios);
    const shares = ratios.map(ratio => money(perShare, total.currency));
    let remaining = total.minorUnits - shares.reduce((acc, share) => acc + share.minorUnits, 0);
    for (let i = 0; i < remaining; i++) {
        shares[i].minorUnits++;
    }
    return shares;
}

export { Money, money, addMoney, allocateMoney };
