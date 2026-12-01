import { Weekday } from 'date-fns';

export function expandWeekdaySpec(spec: string): Weekday[] {
    const tokens = spec.split(',');
    const weekdays: Set<Weekday> = new Set();

    for (const token of tokens) {
        if (token.trim() === '') {
            throw new Error('Empty token in specification');
        }

        const parts = token.trim().split('-');
        if (parts.length !== 2) {
            throw new Error(`Malformed range: ${token}`);
        }

        const start = parts[0].toLowerCase();
        const end = parts[1].toLowerCase();

        if (!['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(start) || !['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(end)) {
            throw new Error(`Unknown token: ${token}`);
        }

        const startIndex = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(start);
        const endIndex = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(end);

        if (startIndex <= endIndex) {
            for (let i = startIndex; i <= endIndex; i++) {
                weekdays.add(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i] as Weekday);
            }
        } else {
            for (let i = startIndex; i < 7; i++) {
                weekdays.add(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i] as Weekday);
            }
            for (let i = 0; i <= endIndex; i++) {
                weekdays.add(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][i] as Weekday);
            }
        }
    }

    return Array.from(weekdays).sort((a, b) => a.localeCompare(b));
}
