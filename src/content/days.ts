/**
 * Days as CLP counts them (US Eastern): an album's "closes in N days" and a Moments album's "deleted in N days" are
 * calendar days in New York, so a count never jumps a day late in the evening.
 */
export const easternDay = (ms: number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(ms));

/** Calendar days from today until `iso` (0: today, never below), or undefined without one. */
export const daysUntil = (iso: string | undefined, now = Date.now()) =>
  iso ? Math.max(0, Math.round((Date.parse(easternDay(Date.parse(iso))) - Date.parse(easternDay(now))) / 864e5)) : undefined;
