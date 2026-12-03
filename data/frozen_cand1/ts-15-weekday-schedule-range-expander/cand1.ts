export function expandWeekdaySpec(spec: string): Weekday[] {
  if (!spec) {
    throw new Error("Empty spec");
  }

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const result: Set<Weekday> = new Set();

  for (const token of spec.split(',')) {
    const [start, end] = token.split('-').map(day => day.trim().toUpperCase());
    if (start === end) {
      result.add(start);
    } else if (weekdays.includes(start) && weekdays.includes(end)) {
      const startIndex = weekdays.indexOf(start);
      const endIndex = weekdays.indexOf(end);

      if (startIndex <= endIndex) {
        for (let i = startIndex; i <= endIndex; i++) {
          result.add(weekdays[i]);
        }
      } else {
        for (let i = startIndex; i < weekdays.length; i++) {
          result.add(weekdays[i]);
        }
        for (let i = 0; i <= endIndex; i++) {
          result.add(weekdays[i]);
        }
      }
    } else {
      throw new Error(`Unknown token: ${token}`);
    }
  }

  return Array.from(result).sort((a, b) => {
    const indexA = weekdays.indexOf(a);
    const indexB = weekdays.indexOf(b);
    return indexA - indexB;
  });
}
