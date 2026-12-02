type Money<C extends string> = Readonly<{ minorUnits: number; currency: C }>;

function money<C extends string>(minorUnits: number, currency: C): Money<C> {
  if (!Number.isInteger(minorUnits)) {
    throw new RangeError("Minor units must be an integer");
  }
  return { minorUnits, currency };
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
  const totalMinorUnits = total.minorUnits;
  const sumOfRatios = ratios.reduce((acc, ratio) => acc + ratio, 0);
  const shares = ratios.map((ratio, index) => {
    const base = Math.floor(totalMinorUnits * ratio / sumOfRatios);
    return money(base + (index < (totalMinorUnits % sumOfRatios) ? 1 : 0), total.currency);
  });
  const sum = shares.reduce((acc, share) => acc + share.minorUnits, 0);
  if (sum !== totalMinorUnits) {
    throw new Error("Share allocation resulted in minor unit loss");
  }
  return shares;
}
