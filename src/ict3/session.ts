export interface LondonSessionWindow {
  /** Minutes after midnight in Europe/London. */
  startMinute: number;
  /** Minutes after midnight in Europe/London; exclusive. */
  endMinute: number;
}

export const DEFAULT_LONDON_SESSION: LondonSessionWindow = {
  startMinute: 7 * 60,
  endMinute: 16 * 60,
};

const LONDON_TIME_ZONE = 'Europe/London';
const londonClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: LONDON_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Convert an HTML time input value such as "07:30" to minutes after midnight. */
export function parseSessionTime(value: string): number | undefined {
  const match = /^(?:([01]\d|2[0-3])):([0-5]\d)$/.exec(value);
  if (!match) return undefined;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatSessionTime(minuteOfDay: number): string {
  if (!Number.isInteger(minuteOfDay) || minuteOfDay < 0 || minuteOfDay >= 24 * 60) {
    return '';
  }
  const hour = Math.floor(minuteOfDay / 60).toString().padStart(2, '0');
  const minute = (minuteOfDay % 60).toString().padStart(2, '0');
  return `${hour}:${minute}`;
}

export function isValidLondonSessionWindow(window: LondonSessionWindow): boolean {
  return Number.isInteger(window.startMinute) &&
    Number.isInteger(window.endMinute) &&
    window.startMinute >= 0 && window.startMinute < 24 * 60 &&
    window.endMinute > 0 && window.endMinute < 24 * 60 &&
    window.startMinute < window.endMinute;
}

/**
 * Check a bar against a configurable London-local session window. Intl applies
 * the UK daylight-saving offset automatically. The start is inclusive and end
 * is exclusive; overnight windows are intentionally not supported.
 */
export function isWithinLondonSession(
  timestamp: number,
  window: LondonSessionWindow = DEFAULT_LONDON_SESSION,
): boolean {
  if (!Number.isFinite(timestamp) || !isValidLondonSessionWindow(window)) return false;

  const parts = londonClock.formatToParts(new Date(timestamp));
  const hour = Number(parts.find((part) => part.type === 'hour')?.value);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return false;

  const minuteOfDay = hour * 60 + minute;
  return minuteOfDay >= window.startMinute && minuteOfDay < window.endMinute;
}
