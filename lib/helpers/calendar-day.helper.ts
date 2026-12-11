import type { CalendarDate } from "../types";
import describeValue from "./describe-value.helper";
import padNumber from "./pad-number.helper";
import utcTimeOf from "./utc-time.helper";
import { readCalendarDate } from "./zoned-date.helper";

const DAY_MS = 86_400_000;
// 0001-01-01 and 9999-12-31 as UTC midnights: the days calendar arithmetic reaches.
const FIRST_DAY = -62135596800000;
const LAST_DAY = 253402214400000;

/**
 * Reads a calendar date that must be a "yyyy-MM-dd" string: a value of another type throws a
 * `TypeError`, a string that is not a real date a `RangeError`.
 */
const readIsoDate = (value: unknown, source: string): CalendarDate => {
  if (typeof value !== "string") {
    throw new TypeError(
      `${source}: expected a calendar date string like "2026-11-10", received ${describeValue(value)}`
    );
  }
  return readCalendarDate(value, "UTC", source);
};

/** The UTC midnight of a calendar date, in milliseconds. */
const utcMidnight = (date: CalendarDate): number => utcTimeOf(date);

/** Writes the calendar date of a UTC midnight as "yyyy-MM-dd". */
const isoDateOf = (time: number): string => {
  const date = new Date(time);
  return `${padNumber(date.getUTCFullYear(), 4)}-${padNumber(date.getUTCMonth() + 1, 2)}-${padNumber(date.getUTCDate(), 2)}`;
};

export { DAY_MS, FIRST_DAY, isoDateOf, LAST_DAY, readIsoDate, utcMidnight };
