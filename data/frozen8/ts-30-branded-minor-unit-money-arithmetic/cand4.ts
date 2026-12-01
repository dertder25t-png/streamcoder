type Money<C extends string> = Readonly<{
  readonly minorUnits: number;
  readonly currency: C;
}>;

function money(minorUnits: number, currency: string): Money<typeof currency> {
  if (!Number.isInteger(minorUnits)) {
    throw new RangeError("Minor units must be an integer");
  }
  return { minorUnits, currency };
}

function addMoney<C extends string>(a: Money<C>, b: Money<C>): Money<C> {
  if (a.currency !== b.currency) {
    throw new Error("Currencies must match");
  }
  return money(a.minorUnits + b.minorUnits, a.currency);
}

function allocateMoney<C extends string>(total: Money<C>, ratios: readonly number[]): Money<C>[] {
  if (ratios.some(ratio => ratio <= 0)) {
    throw new RangeError("Ratios must be positive");
  }
  const totalRatio = ratios.reduce((acc, ratio) => acc + ratio, 0);
  const perRatio = total.minorUnits / totalRatio;
  const shares = ratios.map(ratio => Math.floor(perRatio * ratio));
  const remainder = total.minorUnits - shares.reduce((acc, share) => acc + share, 0);
  shares.forEach((share, i) => {
    if (share > 0) {
      shares[i] += Math.min(remainder, 1);
      remainder -= shares[i] - share;
    }
  });
  return shares.map((minorUnits, i) => money(minorUnits, total.currency));
}

export { money, addMoney, allocateMoney };
