import { parse, format } from 'date-fns';
import { enUS } from 'date-fns/locale';

export function expandWeekdaySpec(spec: string): string[] {
  if (!spec) throw new Error('Empty spec');
  const weekdays: Set<string> = new Set();
  const tokens = spec.split(',');

  tokens.forEach(token => {
    const parts = token.split('-');
    if (parts.length !== 2) throw new Error('Malformed range');

    const [startStr, endStr] = parts.map(part => part.trim().toUpperCase());
    if (!['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].includes(startStr) || !['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].includes(endStr)) {
      throw new Error('Unknown token');
    }

    const startDate = parse(startStr, 'EEE', new Date(), { locale: enUS });
    const endDate = parse(endStr, 'EEE', new Date(), { locale: enUS });

    let currentDate = startDate;
    while (format(currentDate, 'EEE', { locale: enUS }) !== format(endDate, 'EEE', { locale: enUS })) {
      weekdays.add(format(currentDate, 'EEE', { locale: enUS }));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    weekdays.add(format(endDate, 'EEE', { locale: enUS }));
  });

  const sortedWeekdays = Array.from(weekdays).sort((a, b) => {
    const aIndex = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].indexOf(a);
    const bIndex = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].indexOf(b);
    return aIndex - bIndex;
  });

  return sortedWeekdays;
}
