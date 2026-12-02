import { Weekday } from 'react-day-picker';

const DAY_NAMES: { [key: string]: Weekday } = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

function expandWeekdaySpec(spec: string): Weekday[] {
  if (!spec || !/^[a-z]{3}(-[a-z]{3})?(,[a-z]{3}(-[a-z]{3})?)*$/i.test(spec)) {
    throw new Error('Invalid weekday spec');
  }

  const tokens = spec.split(',');
  const expandedDays: Set<Weekday> = new Set();

  for (const token of tokens) {
    const [start, end] = token.split('-');
    const startDay = start.toLowerCase();
    const endDay = end ? end.toLowerCase() : startDay;

    if (!DAY_NAMES[startDay] || !DAY_NAMES[endDay]) {
      throw new Error('Unknown weekday token');
    }

    const startIndex = Object.keys(DAY_NAMES).indexOf(startDay);
    const endIndex = Object.keys(DAY_NAMES).indexOf(endDay);

    if (startIndex <= endIndex) {
      for (let i = startIndex; i <= endIndex; i++) {
        expandedDays.add(DAY_NAMES[Object.keys(DAY_NAMES)[i]]);
      }
    } else {
      for (let i = startIndex; i < Object.keys(DAY_NAMES).length; i++) {
        expandedDays.add(DAY_NAMES[Object.keys(DAY_NAMES)[i]]);
      }
      for (let i = 0; i <= endIndex; i++) {
        expandedDays.add(DAY_NAMES[Object.keys(DAY_NAMES)[i]]);
      }
    }
  }

  return Array.from(expandedDays).sort((a, b) => a.localeCompare(b));
}

export { expandWeekdaySpec };
