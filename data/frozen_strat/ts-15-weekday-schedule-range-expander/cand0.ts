import { Weekday } from 'date-fns';

export function expandWeekdaySpec(spec: string): Weekday[] {
  if (!spec) {
    throw new Error('Empty spec');
  }

  const tokens = spec.split(',');
  const weekdays: Set<Weekday> = new Set();

  for (const token of tokens) {
    const parts = token.split('-');
    if (parts.length !== 2) {
      throw new Error(`Malformed range: ${token}`);
    }

    const start = parts[0].toLowerCase() as Weekday;
    const end = parts[1].toLowerCase() as Weekday;

    if (!['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(start) || !['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(end)) {
      throw new Error(`Unknown token: ${token}`);
    }

    const startIdx = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(start);
    const endIdx = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(end);

    if (startIdx <= endIdx) {
      for (let i = startIdx; i <= endIdx; i++) {
        weekdays.add(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i] as Weekday);
      }
    } else {
      for (let i = startIdx; i < 7; i++) {
        weekdays.add(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i] as Weekday);
      }
      for (let i = 0; i <= endIdx; i++) {
        weekdays.add(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i] as Weekday);
      }
    }
  }

  return Array.from(weekdays).sort((a, b) => a.localeCompare(b));
}
