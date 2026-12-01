export type Money<C extends string> = {
  readonly minorUnits: number;
  readonly currency: C;
} & { _type: unique symbol };

export function money(minorUnits: number, currency: string): Money<typeof currency> {
  if (!Number.isInteger(minorUnits)) {
    throw new RangeError("minorUnits must be an integer");
  }
  return { minorUnits, currency, _type: Symbol() };
}

export function addMoney<C extends string>(a: Money<C>, b: Money<C>): Money<C> {
  if (a.currency !== b.currency) {
    throw new Error("Cannot add money of different currencies");
  }
  return money(a.minorUnits + b.minorUnits, a.currency);
}

export function allocateMoney<C extends string>(
  total: Money<C>,
  ratios: readonly number[]
): Money<C>[] {
  const sumOfRatios = ratios.reduce((acc, ratio) => acc + ratio, 0);
  if (sumOfRatios === 0) {
    throw new RangeError("Sum of ratios must be greater than zero");
  }
  const baseShare = Math.floor((total.minorUnits * 100) / sumOfRatios);
  const extraUnits = total.minorUnits * 100 - baseShare * sumOfRatios;
  const shares = ratios.map((ratio, index) => {
    const units = baseShare * ratio + (index < extraUnits ? 1 : 0);
    return money(units / 100, total.currency);
  });
  if (shares.reduce((acc, share) => acc + share.minorUnits, 0) !== total.minorUnits) {
    throw new Error("Allocated shares do not sum to total");
  }
  return shares;
}
