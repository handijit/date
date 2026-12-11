import type { CalendarDate, CalendarDateTime } from "../types";

type UtcTimeParts = CalendarDate & Partial<CalendarDateTime>;

/**
 * Reads a date and a time of day as if they were UTC, in milliseconds. `setUTCFullYear`, because
 * `Date.UTC` reads the years 0 to 99 as 1900 to 1999.
 */
const utcTimeOf = ({
  year,
  month,
  day,
  hour = 0,
  minute = 0,
  second = 0,
}: UtcTimeParts): number => {
  const time = new Date(0);
  time.setUTCFullYear(year, month - 1, day);
  time.setUTCHours(hour, minute, second, 0);
  return time.getTime();
};

export default utcTimeOf;
