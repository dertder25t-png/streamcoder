export type Money<C extends string> = Readonly<{ minorUnits: number; currency: C }>;

export function money(minorUnits: number, currency: string): Money<C> {
  if (!Number.isInteger(minorUnits)) {
    throw new RangeError('Minor units must be an integer');
  }
  return { minorUnits, currency } as Money<C>;
}

export function addMoney<C extends string>(a: Money<C>, b: Money<C>): Money<C> {
  if (a.currency !== b.currency) {
    throw new Error('Cannot add money of different currencies');
  }
  return money(a.minorUnits + b.minorUnits, a.currency);
}

export function allocateMoney<C extends string>(total: Money<C>, ratios: readonly number[]): Money<C>[] {
  if (total.minorUnits < 0 || ratios.some(ratio => ratio <= 0)) {
    throw new RangeError('Total and ratios must be positive integers');
  }

  const sumOfRatios = ratios.reduce((acc, ratio) => acc + ratio, 0);
  const baseShare = Math.floor(total.minorUnits / sumOfRatios);
  const remainder = total.minorUnits % sumOfRatios;
  const shares = ratios.map((ratio, index) => {
    const share = baseShare + (index < remainder ? 1 : 0);
    return money(share, total.currency);
  });

  if (shares.reduce((acc, share) => acc + share.minorUnits, 0) !== total.minorUnits) {
    throw new Error('Total not preserved in allocation');
  }

  return shares;
}
