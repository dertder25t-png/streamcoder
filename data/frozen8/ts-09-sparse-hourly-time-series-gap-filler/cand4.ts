function fillMissingHours(
  points: readonly { hourMs: number; value: number }[],
  fillValue: number = 0
): { hourMs: number; value: number }[] {
  if (points.length <= 1) {
    return [...points];
  }

  const filledPoints: { hourMs: number; value: number }[] = [];
  let currentHour = points[0].hourMs;

  for (const point of points) {
    while (currentHour < point.hourMs) {
      filledPoints.push({ hourMs: currentHour, value: fillValue });
      currentHour += 3600000;
    }
    filledPoints.push({ ...point });
    currentHour = point.hourMs + 3600000;
  }

  return filledPoints;
}

export { fillMissingHours };
