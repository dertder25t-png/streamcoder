import { Weekday } from 'date-fns';

export function expandWeekdaySpec(spec: string): Weekday[] {
  if (!spec) {
    throw new Error('Empty spec provided');
  }

  const weekdays: Set<Weekday> = new Set();
  const tokens = spec.split(',');

  for (const token of tokens) {
    const [from, to] = token.split('-').map(t => t.toLowerCase());
    const fromDay = from as Weekday;
    const toDay = to as Weekday;

    if (!fromDay || !toDay) {
      throw new Error(`Unknown token: ${token}`);
    }

    if (fromDay === toDay) {
      weekdays.add(fromDay);
    } else if (fromDay < toDay) {
      for (let day = fromDay; day <= toDay; day = (day as Weekday) + 1) {
        weekdays.add(day);
      }
    } else {
      const daysInWeek = 7;
      for (let day = fromDay; day <= toDay + daysInWeek; day = (day as Weekday) + 1) {
        weekdays.add(day);
      }
    }
  }

  return Array.from(weekdays).sort((a, b) => {
    const order: Record<Weekday, number> = {
      mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sun: 7
    };
    return order[a] - order[b];
  });
}
