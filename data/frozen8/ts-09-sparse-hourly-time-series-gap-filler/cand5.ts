type DataPoint = { hourMs: number; value: number };

function fillMissingHours(points: readonly DataPoint[], fillValue: number = 0): DataPoint[] {
  if (points.length <= 1) {
    return [...points];
  }

  const filledPoints: DataPoint[] = [];
  let currentPointIndex = 0;

  const startHour = points[0].hourMs;
  const endHour = points[points.length - 1].hourMs;

  for (let currentHour = startHour; currentHour <= endHour; currentHour += 3600000) {
    if (currentPointIndex < points.length && points[currentPointIndex].hourMs === currentHour) {
      filledPoints.push(points[currentPointIndex]);
      currentPointIndex++;
    } else {
      filledPoints.push({ hourMs: currentHour, value: fillValue });
    }
  }

  return filledPoints;
}

export { fillMissingHours };
