// Tricky edge cases:
// - Non-integer minorUnits in money() should throw RangeError
// - Negative or zero ratios in allocateMoney() should throw RangeError
// - Mismatches in currency between money() calls in addMoney() should throw Error

export type Money<C extends string> = {
  readonly minorUnits: number;
  readonly currency: C;
} & { [key: string]: never };

function money<C extends string>(minorUnits: number, currency: C): Money<C> {
  if (!Number.isInteger(minorUnits)) {
    throw new RangeError("minorUnits must be an integer");
  }
  return { minorUnits, currency };
}

function addMoney<C extends string>(a: Money<C>, b: Money<C>): Money<C> {
  if (a.currency !== b.currency) {
    throw new Error("Cannot add money of different currencies");
  }
  return money(a.minorUnits + b.minorUnits, a.currency);
}

function allocateMoney<C extends string>(
  total: Money<C>,
  ratios: readonly number[]
): Money<C>[] {
  const totalCents = total.minorUnits;
  const totalRatio = ratios.reduce((acc, ratio) => acc + ratio, 0);

  if (totalRatio <= 0 || ratios.some(ratio => ratio < 0)) {
    throw new RangeError("Ratios must be positive and non-zero");
  }

  const shares = ratios.map((ratio, index) => {
    const baseShare = Math.floor((totalCents * ratio) / totalRatio);
    const extraShare = index < totalCents % totalRatio ? 1 : 0;
    return money(baseShare + extraShare, total.currency);
  });

  return shares;
}
