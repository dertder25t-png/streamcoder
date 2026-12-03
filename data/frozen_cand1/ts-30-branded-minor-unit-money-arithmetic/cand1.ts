type Money<C extends string> = {
  readonly minorUnits: number;
  readonly currency: C;
};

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

function allocateMoney<C extends string>(
  total: Money<C>,
  ratios: readonly number[]
): Money<C>[] {
  const totalCents = total.minorUnits;
  const sumOfRatios = ratios.reduce((sum, ratio) => sum + ratio, 0);

  if (!Number.isInteger(totalCents) || sumOfRatios <= 0) {
    throw new RangeError("Invalid total or ratios");
  }

  const baseShare = Math.floor(totalCents * ratios[0] / sumOfRatios);
  const extraCents = totalCents - baseShare * ratios.length;

  const shares: Money<C>[] = ratios.map((ratio, index) => {
    const minorUnits = baseShare + (index < extraCents ? 1 : 0);
    return money(minorUnits, total.currency);
  });

  if (shares.reduce((sum, share) => sum + share.minorUnits, 0) !== totalCents) {
    throw new Error("Allocated money does not sum to the total");
  }

  return shares;
}
