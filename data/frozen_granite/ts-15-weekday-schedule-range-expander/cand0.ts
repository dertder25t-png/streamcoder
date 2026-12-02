const weekdayNames: Record<string, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  fric: 'Fri', // unused, for clarity of keys
  sat: 'Sat',
  sun: 'Sun',
};
const weekdaySet: Set<string> = new Set([
  'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun',
]);

function normalizeWeekday(token: string): string | null {
  const lowered = token.toLowerCase().trim();
  const name = weekdayNames[lowered];
  if (name === undefined) return null;
  return name;
}

function expandRange(start: string, end: string): string[] {
  const startLC = start.toLowerCase();
  const endLC = end.toLowerCase();
  const startDayIndex = weekdaySet.has(start) ? weekdaySet.values().next().value as number : -1; // simpler: map
  // Use direct mapping
  const indexMap: Record<string, number> = {
    mon: 0,
    tue: 1,
    wed: 2,
    thu: 3,
    fri: 4,
    sat: 5,
    sun: 6,
  };
  const idxStart = indexMap[startLC];
  const idxEnd = indexMap[endLC];
  if (idxStart === undefined || idxEnd === undefined) {
    // Should not happen as normalized
    return [];
  }

  const days = new Array<string>(7).fill('');
  // Helper to get weekday name from index (0=Mon,6=Sun)
  const getName = (i: number) => {
    const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return names[(i + 7) % 7];
  };

  const rangeLen = (idxEnd - idxStart + 7) % 7;
  if (rangeLen <= 0) rangeLen += 7; // if end <= start, it's wrap

  if (rangeLen === 0) {
    return [start];
  }

  if (idxStart <= idxEnd) {
    // normal non-wrap
    for (let i = 0; i < rangeLen; i++) {
      const dayIndex = (idxStart + i) % 7;
      days[i] = getName(dayIndex);
    }
  } else {
    // wrap around
    for (let i = 0; i < rangeLen; i++) {
      const dayIndex = (idxStart + i) % 7;
      days[i] = getName(dayIndex);
    }
  }

  return days as unknown as string[];
}

function parseSpec(spec: string): Weekday[] {
  if (spec === '') {
    throw new Error('empty spec');
  }

  const parts = spec.split(',');
  const collected: Set<string> = new Set();

  for (const part of parts) {
    if (part.trim() === '') {
      throw new Error('malformed range (empty part)');
    }

    // Check if it's a range "X-Y"
    const rangeRegex = /^[a-zA-Z]{3}-[a-zA-Z]{3}$/;
    if (rangeRegex.test(part)) {
      const tokens = part.split('-');
      if (tokens.length !== 2) {
        throw new Error('malformed range');
      }
      const startNorm = normalizeWeekday(tokens[0]);
      const endNorm = normalizeWeekday(tokens[1]);
      if (startNorm === null || endNorm === null) {
        throw new Error('unknown token');
      }
      const expanded = expandRange(startNorm, endNorm);
      for (const day of expanded) {
        collected.add(day);
      }
    } else {
      // single weekday
      const norm = normalizeWeekday(part);
      if (norm === null) {
        throw new Error('unknown token');
      }
      collected.add(norm);
    }
  }

  // Convert collected to array and sort canonically Mon..Sun
  const result: Weekday[] = [];
  for (const name of weekdaySet) {
    if (collected.has(name)) {
      result.push(name);
    }
  }
  return result;
}

export function expandWeekdaySpec(spec: string): Weekday[] {
  const specLC = spec.toLowerCase().trim();
  if (specLC === '') {
    throw new Error('empty spec');
  }
  return parseSpec(spec);
}

type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
