import type { CalendarDate, CalendarDateTime } from "../types";
import { isRealDate } from "./calendar.helper";
import describeValue from "./describe-value.helper";
import getZoneFormatter, { MAX_ECHOED_LENGTH } from "./zone-formatter.helper";

const DEFAULT_TIME_ZONE = "Europe/Istanbul";
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
// 0001-01-02T00:00Z and 9999-12-30T23:59:59.999Z. The one-day margin keeps the year inside
// 1 to 9999 in every time zone, so the text never needs an era or a fifth year digit.
const MIN_TIMESTAMP = -62135510400000;
const MAX_TIMESTAMP = 253402214399999;

/**
 * Reads an instant: a `Date` (from any realm) or a timestamp in milliseconds. A fraction of a
 * millisecond is cut toward zero, as `new Date(value)` does, so every function sees the instant
 * Intl formats.
 */
const readTimestamp = (date: unknown, source: string): number => {
  let timestamp: number;
  if (typeof date === "number") {
    timestamp = date;
  } else {
    try {
      // Reads the internal time value, so a Date from another realm (an iframe, an Electron
      // context) passes and a look-alike object does not.
      timestamp = Date.prototype.getTime.call(date);
    } catch {
      throw new TypeError(
        `${source}: expected a Date or a timestamp in milliseconds, received ${describeValue(date)}`
      );
    }
  }

  if (Number.isNaN(timestamp)) {
    throw new RangeError(`${source}: received an invalid date`);
  }
  if (timestamp < MIN_TIMESTAMP || timestamp > MAX_TIMESTAMP) {
    throw new RangeError(
      `${source}: the date is outside the supported years 0001 to 9999`
    );
  }
  // + 0 turns the -0 of a small negative fraction into 0.
  return Math.trunc(timestamp) + 0;
};

/** The fields a formatter's parts must hold, with the range each must fall in. */
const FIELD_RANGES = {
  year: [1, 9999],
  month: [1, 12],
  day: [1, 31],
  hour: [0, 23],
  minute: [0, 59],
  second: [0, 59],
} as const;

/**
 * The hour on a 24-hour clock. The formatter asks for `hourCycle: "h23"`, but an engine may not
 * honour it: one answers on a 12-hour clock with a `dayPeriod` part ("AM" / "PM"), another writes
 * midnight as 24 (the old `h24` bug). Both read right here, so the answer does not depend on how
 * far a platform's Intl goes (React Native's Hermes uses the device's own on iOS and Android).
 */
const readHour = (
  hour: string | undefined,
  dayPeriod: string | undefined
): number => {
  const value = Number(hour);
  if (dayPeriod === undefined) return value === 24 ? 0 : value;
  if (/^a/i.test(dayPeriod)) return value % 12;
  if (/^p/i.test(dayPeriod)) return (value % 12) + 12;
  return Number.NaN;
};

/** Reads the wall-clock date and time a checked timestamp has in a time zone. */
const readWallClock = (
  timestamp: number,
  timeZone: unknown,
  source: string
): CalendarDateTime => {
  if (typeof timeZone !== "string") {
    throw new TypeError(
      `${source}: expected timeZone to be a string, received ${describeValue(timeZone)}`
    );
  }

  const fields: Record<string, string> = {};
  for (const part of getZoneFormatter(timeZone, source).formatToParts(
    timestamp
  )) {
    fields[part.type] = part.value;
  }
  const wallClock: CalendarDateTime = {
    year: Number(fields.year),
    month: Number(fields.month),
    day: Number(fields.day),
    hour: readHour(fields.hour, fields.dayPeriod),
    minute: Number(fields.minute),
    second: Number(fields.second),
  };
  // A platform whose Intl answers in a shape not read above fails loudly here, never with a
  // wrong time.
  for (const [name, [min, max]] of Object.entries(FIELD_RANGES)) {
    const value = wallClock[name as keyof CalendarDateTime];
    if (!Number.isInteger(value) || value < min || value > max) {
      throw new Error(
        `${source}: the platform's Intl.DateTimeFormat answered with a date this package cannot read (${name})`
      );
    }
  }
  return wallClock;
};

/** Reads the wall-clock date and time an instant has in a time zone. */
const readInstant = (
  date: unknown,
  timeZone: unknown,
  source: string
): CalendarDateTime =>
  readWallClock(readTimestamp(date, source), timeZone, source);

/**
 * Reads a calendar date: a "yyyy-MM-dd" string is taken as written (a business date has no
 * time zone), anything else is an instant read in `timeZone`.
 */
const readCalendarDate = (
  date: unknown,
  timeZone: unknown,
  source: string
): CalendarDate => {
  if (typeof date !== "string") return readInstant(date, timeZone, source);

  const match = ISO_DATE_PATTERN.exec(date);
  if (match !== null) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (isRealDate(year, month, day)) return { year, month, day };
  }
  throw new RangeError(
    `${source}: expected a real calendar date like "2026-11-10", received "${date.slice(0, MAX_ECHOED_LENGTH)}"`
  );
};

export {
  DEFAULT_TIME_ZONE,
  MAX_TIMESTAMP,
  MIN_TIMESTAMP,
  readCalendarDate,
  readInstant,
  readTimestamp,
  readWallClock,
};
