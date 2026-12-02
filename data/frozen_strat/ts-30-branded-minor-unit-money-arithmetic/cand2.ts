type Money<C extends string> = { readonly minorUnits: number; readonly currency: C } & { readonly __brand: unique symbol };

function money<C extends string>(minorUnits: number, currency: C): Money<C> {
    if (!Number.isInteger(minorUnits)) {
        throw new RangeError("Minor units must be an integer");
    }
    return { minorUnits, currency, __brand: Symbol() };
}

function addMoney<C extends string>(a: Money<C>, b: Money<C>): Money<C> {
    if (a.currency !== b.currency) {
        throw new Error("Cannot add money of different currencies");
    }
    return money(a.minorUnits + b.minorUnits, a.currency);
}

function allocateMoney<C extends string>(total: Money<C>, ratios: readonly number[]): Money<C>[] {
    if (ratios.some(ratio => ratio <= 0)) {
        throw new RangeError("Ratios must be positive");
    }
    const totalRatio = ratios.reduce((acc, ratio) => acc + ratio, 0);
    if (!Number.isInteger(total.minorUnits)) {
        throw new RangeError("Total minor units must be an integer");
    }

    const shares = ratios.map((ratio, index) => {
        const baseShare = Math.floor(total.minorUnits * ratio / totalRatio);
        return money(baseShare + (index < total.minorUnits % totalRatio ? 1 : 0), total.currency);
    });

    return shares;
}
