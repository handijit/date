import { DAY_MS, readIsoDate } from "../helpers/calendar-day.helper";
import describeValue from "../helpers/describe-value.helper";
import utcTimeOf from "../helpers/utc-time.helper";
import {
  DEFAULT_TIME_ZONE,
  MAX_TIMESTAMP,
  MIN_TIMESTAMP,
  readWallClock,
} from "../helpers/zoned-date.helper";
import type { TimeZoneOptions } from "../types";

const SECOND_MS = 1000;
// "HH:mm" or "HH:mm:ss" on the 24-hour clock.
const TIME = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;
const SOURCE = "zonedTimeToInstant";

/** The whole second at or before an instant inside the range the zone database is read in. */
const clampToSecond = (instant: number): number => {
  const clamped = Math.min(Math.max(instant, MIN_TIMESTAMP), MAX_TIMESTAMP);
  return clamped - (((clamped % SECOND_MS) + SECOND_MS) % SECOND_MS);
};

/**
 * How far the wall clock of `timeZone` is ahead of UTC at a whole-second instant, in
 * milliseconds. The seconds count: local mean time (Istanbul's +01:56:56 until 1910) is not a
 * whole number of minutes.
 */
const offsetAt = (instant: number, timeZone: string): number =>
  utcTimeOf(readWallClock(instant, timeZone, SOURCE)) - instant;

/**
 * Returns the instant, in milliseconds, at which the wall clock of a time zone shows a calendar
 * date ("yyyy-MM-dd") and a time of day ("HH:mm" or "HH:mm:ss"): the moment "09:00 on 12 November
 * in Istanbul" happens. A time the clocks skip (the hour they go forward) is moved forward by the
 * gap; a time that happens twice (the hour they go back) is the first of the two.
 */
const zonedTimeToInstant = (
  date: string,
  time: string,
  { timeZone = DEFAULT_TIME_ZONE }: TimeZoneOptions = {}
): number => {
  const { year, month, day } = readIsoDate(date, SOURCE);
  if (typeof time !== "string") {
    throw new TypeError(
      `${SOURCE}: expected a time of day string like "09:30", received ${describeValue(time)}`
    );
  }
  const match = TIME.exec(time);
  if (match === null) {
    throw new RangeError(
      `${SOURCE}: expected a time of day like "09:30", received "${time.slice(0, 32)}"`
    );
  }
  const wall = utcTimeOf({
    year,
    month,
    day,
    hour: Number(match[1]),
    minute: Number(match[2]),
    second: Number(match[3] ?? 0),
  });
  // The offsets a day before and a day after: a time zone changes its offset at most once in
  // two days, so the instant is the wall time less one of them.
  const before = offsetAt(clampToSecond(wall - DAY_MS), timeZone);
  const after = offsetAt(clampToSecond(wall + DAY_MS), timeZone);
  const earlier = wall - Math.max(before, after);
  const later = wall - Math.min(before, after);
  for (const candidate of [earlier, later]) {
    // The first and the last day of the range need a zone database reading outside it.
    if (candidate < MIN_TIMESTAMP || candidate > MAX_TIMESTAMP) {
      throw new RangeError(
        `${SOURCE}: the date is outside the supported years 0001 to 9999`
      );
    }
    if (offsetAt(candidate, timeZone) === wall - candidate) return candidate;
  }
  // In the gap: the wall time read with the offset before the change, which a clock that kept
  // going would show.
  return wall - before;
};

export default zonedTimeToInstant;
