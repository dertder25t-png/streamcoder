export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

const weekdayMap = { Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu', Fri: 'Fri', Sat: 'Sat', Sun: 'Sun' } as const;
const inverseWeekdayMap = Object.fromEntries(
  Object.entries(weekdayMap).map(([k, v]) => [v, k])
) as Record<Weekday, Weekday>;

function normalize(name: string): Weekday | undefined {
  const n = name.trim().toLowerCase();
  return weekdayMap[n] ?? undefined;
}

export function expandWeekdaySpec(spec: string): Weekday[] {
  if (typeof spec !== 'string' || spec.trim().length === 0) {
    throw new Error('empty spec');
  }

  const tokens = spec.split(/,\s*/).map(tok => tok.trim());

  for (const tok of tokens) {
    if (tok.includes('-')) {
      const parts = tok.split('-');
      if (parts.length !== 2) {
        throw new Error(`malformed range "${tok}"`);
      }
      const left = normalize(parts[0]);
      const right = normalize(parts[1]);
      if (left === undefined || right === undefined) {
        throw new Error(`unknown token "${parts[0]}" or "${parts[1]}"`);
      }
      if (parts[0].includes(' ') || parts[1].includes(' ')) {
        throw new Error(`malformed range "${tok}"`);
      }
    } else {
      const wd = normalize(tok);
      if (wd === undefined) {
        throw new Error(`unknown token "${tok}"`);
      }
    }
  }

  const set: Set<Weekday> = new Set();

  for (const tok of tokens) {
    if (tok.includes('-')) {
      const parts = tok.split('-');
      const left = normalize(parts[0]);
      const right = normalize(parts[1]);
      if (left === undefined || right === undefined) {
        throw new Error(`unknown token "${parts[0]}" or "${parts[1]}"`);
      }

      const days: Weekday[] = [];
      let cur = left;
      while (true) {
        days.push(cur);
        if (cur === right) break;
        const next = inverseWeekdayMap[cur];
        if (next === undefined) break; // should not happen
        cur = next;
      }
      // handle wrap-around: if left > right in Monday=0 order
      const order = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const idxL = order.indexOf(left);
      const idxR = order.indexOf(right);
      if (idxL > idxR) {
        // wrap range: Mon after Sun
        for (let i = 0; i < 7; i++) {
          const d = order[(idxL + i) % 7];
          days.push(d);
        }
      } else {
        // normal range already collected
      }
      for (const d of days) {
        set.add(d);
      }
    } else {
      const wd = normalize(tok);
      if (wd === undefined) {
        throw new Error(`unknown token "${tok}"`);
      }
      set.add(wd);
    }
  }

  // sort Monday through Sunday
  const result: Weekday[] = [];
  for (const d of order) {
    if (set.has(d)) {
      result.push(d);
    }
  }
  return result;
}
