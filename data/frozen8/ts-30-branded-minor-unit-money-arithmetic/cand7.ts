type Money<C extends string> = { readonly minorUnits: number; readonly currency: C } & { _brand: unique symbol };

function money(minorUnits: number, currency: string): Money<C> {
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
  if (ratios.some(ratio => ratio <= 0)) {
    throw new RangeError("All ratios must be positive");
  }

  const totalCents = total.minorUnits;
  const sumOfRatios = ratios.reduce((acc, ratio) => acc + ratio, 0);
  const baseShare = Math.floor(totalCents / sumOfRatios);
  const remainder = totalCents % sumOfRatios;
  const shares = ratios.map((ratio, index) => {
    const share = baseShare + (index < remainder ? 1 : 0);
    return money(share * ratio, total.currency);
  });

  const actualSum = shares.reduce((acc, share) => acc + share.minorUnits, 0);
  if (actualSum !== totalCents) {
    throw new Error("Allocated money does not match total");
  }

  return shares;
}

export { money, addMoney, allocateMoney };
