import { Weekday } from 'moment';

export function expandWeekdaySpec(spec: string): Weekday[] {
  if (!spec) {
    throw new Error('Empty spec provided');
  }

  const tokens = spec.split(',');
  const weekdays: Set<Weekday> = new Set();

  tokens.forEach(token => {
    const parts = token.split('-').map(part => part.trim().toLowerCase());
    if (parts.length !== 2) {
      throw new Error(`Malformed range: ${token}`);
    }

    const [start, end] = parts;
    if (!['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(start) || !['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(end)) {
      throw new Error(`Unknown token: ${token}`);
    }

    const startIndex = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(start);
    const endIndex = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(end);

    if (startIndex < endIndex) {
      for (let i = startIndex; i <= endIndex; i++) {
        weekdays.add(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i]);
      }
    } else {
      for (let i = startIndex; i < 7; i++) {
        weekdays.add(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i]);
      }
      for (let i = 0; i <= endIndex; i++) {
        weekdays.add(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i]);
      }
    }
  });

  return Array.from(weekdays).sort((a, b) => a.localeCompare(b));
}
