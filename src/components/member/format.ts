/** Dates, times and money as My Account shows them (the design's "Sat Dec 5 · 10 am"). */

/** "2026-12-05" -> "Sat Dec 5" (the day as written, never shifted by a time zone). */
export const dayLabel = (date: string) => {
  const d = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '');
};

/** "10:00" or "10:00 AM" -> "10 am", "18:30" -> "6:30 pm"; anything else as it is. */
export const timeLabel = (time: string) => {
  const m = /^(\d{1,2}):(\d{2})\s*(am|pm)?$/i.exec(time.trim());
  if (!m) return time;
  let h = Number(m[1]);
  const ap = m[3] ? m[3].toLowerCase() : h >= 12 ? 'pm' : 'am';
  if (!m[3]) h = h % 12 || 12;
  return `${h}${m[2] === '00' ? '' : `:${m[2]}`} ${ap}`;
};

export const whenLabel = (date: string, start: string) => (start ? `${dayLabel(date)} · ${timeLabel(start)}` : dayLabel(date));

/** The month and day of a date for the Overview's date tile: ["DEC", "5"]. */
export const dateTile = (date: string) => {
  const d = new Date(`${date}T12:00:00Z`);
  return [d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase(), String(d.getUTCDate())];
};

export const money = (n: number | null | undefined) => (n == null ? '—' : n > 0 ? `$${n.toFixed(2)}` : 'Free');
