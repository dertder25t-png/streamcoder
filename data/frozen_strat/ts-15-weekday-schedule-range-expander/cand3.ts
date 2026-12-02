import { Weekday } from 'date-fns';

export function expandWeekdaySpec(spec: string): Weekday[] {
  if (!spec) {
    throw new Error('Empty spec provided');
  }

  const days = spec.split(',').flatMap((token) => {
    token = token.trim();
    if (!token) {
      return [];
    }

    const parts = token.split('-');
    if (parts.length !== 2) {
      throw new Error(`Malformed range: ${token}`);
    }

    const [start, end] = parts.map((day) => day.toLowerCase());
    if (!['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(start) || !['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(end)) {
      throw new Error(`Unknown token: ${token}`);
    }

    if (start === end) {
      return [start];
    }

    const startIndex = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(start);
    const endIndex = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(end);
    if (startIndex <= endIndex) {
      return ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].slice(startIndex, endIndex + 1);
    } else {
      return ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].slice(startIndex).concat(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].slice(0, endIndex + 1));
    }
  });

  const uniqueDays = [...new Set(days)];
  uniqueDays.sort((a, b) => ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(a) - ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(b));

  return uniqueDays as Weekday[];
}
