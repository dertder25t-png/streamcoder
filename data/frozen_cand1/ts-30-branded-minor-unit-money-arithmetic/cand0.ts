// Tricky edge cases:
// - Non-integer minorUnits in money() should throw RangeError
// - Negative or zero ratios in allocateMoney() should throw RangeError
// - Mismatched currencies in addMoney() should fail TypeScript compilation and throw Error at runtime

type Money<C extends string> = {
  readonly minorUnits: number;
  readonly currency: C;
};

function money<C extends string>(minorUnits: number, currency: C): Money<C> {
  if (!Number.isInteger(minorUnits)) {
    throw new RangeError("minorUnits must be an integer");
  }
  return { minorUnits, currency } as Money<C>;
}

function addMoney<C extends string>(a: Money<C>, b: Money<C>): Money<C> {
  if (a.currency !== b.currency) {
    throw new Error("Currencies must match");
  }
  return money(a.minorUnits + b.minorUnits, a.currency);
}

function allocateMoney<C extends string>(total: Money<C>, ratios: readonly number[]): Money<C>[] {
  const sumOfRatios = ratios.reduce((acc, ratio) => acc + ratio, 0);
  if (sumOfRatios <= 0) {
    throw new RangeError("Ratios must be positive");
  }

  const totalMinorUnits = total.minorUnits;
  const shares = ratios.map((ratio, index) => {
    const baseShare = Math.floor(totalMinorUnits * ratio / sumOfRatios);
    return money(baseShare + (index < totalMinorUnits % sumOfRatios ? 1 : 0), total.currency);
  });

  if (shares.reduce((acc, share) => acc + share.minorUnits, 0) !== totalMinorUnits) {
    throw new Error("Failed to allocate money without penny loss");
  }

  return shares;
}
