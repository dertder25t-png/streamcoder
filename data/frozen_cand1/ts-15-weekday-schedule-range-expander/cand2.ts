// Tricky edge cases:
// - Empty string or whitespace should throw an error
// - Unknown tokens should throw an error
// - Malformed ranges like "Mon-" should throw an error
// - Wrap-around ranges like "Fri-Mon" should correctly wrap around the week

// Boundary inputs:
// - "Mon" should return ["Mon"]
// - "Mon-Sun" should return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
// - "Fri-Mon" should return ["Mon", "Tue", "Wed", "Thu", "Fri"]

// Cleanup requirements:
// - Convert all tokens to lowercase
// - Remove any whitespace
// - Sort the results alphabetically
// - Deduplicate the results

import { DayOfWeek } from 'react-day-picker';

export function expandWeekdaySpec(spec: string): DayOfWeek[] {
  if (!spec.trim()) {
    throw new Error('Empty or whitespace-only spec');
  }

  const tokens = spec.toLowerCase().split(',');
  const weekdays: Set<DayOfWeek> = new Set();

  tokens.forEach(token => {
    const parts = token.split('-');
    if (parts.length !== 2) {
      throw new Error(`Malformed range: ${token}`);
    }

    const start = parts[0];
    const end = parts[1];

    if (!['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(start) || !['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(end)) {
      throw new Error(`Unknown token: ${token}`);
    }

    const startIndex = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(start);
    const endIndex = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(end);

    if (startIndex > endIndex) {
      // Wrap-around range
      for (let i = startIndex; i < 7; i++) {
        weekdays.add(weekdays.has('mon') ? 'mon' : ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i]);
      }
      for (let i = 0; i <= endIndex; i++) {
        weekdays.add(weekdays.has('mon') ? 'mon' : ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i]);
      }
    } else {
      // Normal range
      for (let i = startIndex; i <= endIndex; i++) {
        weekdays.add(weekdays.has('mon') ? 'mon' : ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i]);
      }
    }
  });

  return Array.from(weekdays).sort();
}
