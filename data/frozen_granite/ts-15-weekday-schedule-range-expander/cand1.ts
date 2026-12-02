type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

const WEEKDAY_MAP: Record<string, Weekday> = {
  'mon': 'Mon',
  'tue': 'Tue',
  'wed': 'Wed',
  'thu': 'Thu',
  'fri': 'Fri',
  'sat': 'Sat',
  'sun': 'Sun',
};

const DAY_ORDER_INDEX: Record<Weekday, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};

const ALL_DAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function normalizeDayName(input: string): Weekday | null {
  const normalized = input.toLowerCase();
  return WEEKDAY_MAP[normalized] ?? null;
}

function parseSingleToken(token: string): Weekday[] {
  const parts = token.split('-');
  if (parts.length !== 2) {
    return []; // will cause error later
  }
  const startRaw = parts[0].trim();
  const endRaw = parts[1].trim();

  const start = normalizeDayName(startRaw);
  const end = normalizeDayName(endRaw);
  if (start === null || end === null) {
    return []; // will cause error later
  }

  if (startRaw.toLowerCase() === startRaw && endRaw.toLowerCase() === endRaw) {
    // Already normalized? normalizeDayName returns canonical form anyway
  }

  // Handle single day token like "Mon" (no dash) - but we expect ranges have dash
  if (parts[0].length === 3 && parts[1].length === 0) {
    // "Mon-" malformed
    return [];
  }

  // Check for malformed: empty part after dash
  if (startRaw === '' || endRaw === '') {
    return [];
  }

  // Determine if it's a wrap-around range
  const startIdx = DAY_ORDER_INDEX[start];
  const endIdx = DAY_ORDER_INDEX[end];

  if (startIdx <= endIdx) {
    // Normal range, no wrap
    const days: Weekday[] = [];
    for (let i = startIdx; i <= endIdx; i++) {
      days.push(ALL_DAYS[i]);
    }
    return days;
  } else {
    // Wrap-around range, e.g., Fri-Mon
    const days: Weekday[] = [];
    // Add days from start to Sun
    for (let i = startIdx; i < 7; i++) {
      days.push(ALL_DAYS[i]);
    }
    // Add days from Mon to end
    for (let i = 0; i <= endIdx; i++) {
      days.push(ALL_DAYS[i]);
    }
    // Note: Mon might be duplicated if startIdx <= 0? Let's check: if startIdx > endIdx,
    // startIdx is > endIdx, so startIdx >=1 typically. Example: Fri(4)-Mon(0):
    // first loop adds Fri,Sat,Sun; second adds Mon,Tue,Wed,Thu,Fri? Wait Mon(0) <= endIdx(0)? endIdx=0.
    // second loop for i=0 to 0 adds Mon. No overlap because startIdx >=1 so first loop doesn't include Mon.
    // But if range is Sun-Tue: Sun(6)-Tue(1): first loop adds Sun; second adds Mon,Tue,Wed? Actually endIdx=1, second loop i=0..1 adds Mon,Tue. No overlap.
    // However range Mon-Sun (0-6) would be normal range since 0<=6, handled above.
    return days;
  }
}

function parseToken(token: string): Weekday[] {
  // Token could be a single day like "Mon" or a range "Mon-Wed"
  const parts = token.split('-');
  if (parts.length === 1) {
    // Single day token
    const day = normalizeDayName(parts[0].trim());
    if (day === null) {
      return []; // error later
    }
    return [day];
  } else if (parts.length === 2) {
    return parseSingleToken(token);
  } else {
    // More than one dash -> malformed
    return [];
  }
}

export function expandWeekdaySpec(spec: string): Weekday[] {
  if (spec === '') {
    throw new Error('Empty spec');
  }

  // Split by commas, trim each part
  const tokens = spec.split(',');
  const results: Weekday[] = [];

  for (const token of tokens) {
    const trimmed = token.trim();
    if (trimmed === '') {
      // Empty token after comma? e.g., ",Mon" - treat as empty? spec " ,"? Probably malformed
      // According to "malformed ranges like 'Mon-'", empty tokens might be considered malformed.
      // But let's be strict: empty token between commas should be considered empty and cause error?
      // The requirement says throws on empty specs. Not necessarily on empty tokens.
      // However "Mon-" is malformed. Empty token like "" might be considered malformed range? I think safest is to treat empty token as empty range and ignore? No, throw error for empty spec overall already handled.
      // But to be safe, if trimmed === '' we can treat as empty range and continue? Better to throw if we encounter empty token? The requirement says "throws an Error on unknown tokens, empty specs, or malformed ranges". Empty token between commas could be considered malformed? I'll treat it as empty range and continue, but then dedup will handle. However "unknown tokens" might include empty token? Probably not. Let's parse and if parseToken returns empty due to malformed, we throw.
      // So we rely on parseToken returning empty only for malformed; for empty token we would go to split('-') with one part empty -> normalizeDayName returns null -> then parseToken returns [] -> then we check and throw unknown token.
      // So we can just call parseToken and handle.
    }
    const dayList = parseToken(trimmed);
    if (dayList.length === 0) {
      // This means malformed or unknown
      throw new Error(`Malformed or unknown token: '${trimmed}'`);
    }
   
