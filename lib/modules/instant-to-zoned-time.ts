import padNumber from "../helpers/pad-number.helper";
import utcTimeOf from "../helpers/utc-time.helper";
import {
  DEFAULT_TIME_ZONE,
  readTimestamp,
  readWallClock,
} from "../helpers/zoned-date.helper";
import type { TimeZoneOptions, ZonedTime } from "../types";

const SECOND_MS = 1000;
const SOURCE = "instantToZonedTime";

/** Writes an offset in seconds as "+03:00", or "+01:55:52" when it has seconds. */
const formatOffset = (offsetSeconds: number): string => {
  const sign = offsetSeconds < 0 ? "-" : "+";
  const size = Math.abs(offsetSeconds);
  const hours = padNumber(Math.floor(size / 3600), 2);
  const minutes = padNumber(Math.floor(size / 60) % 60, 2);
  const seconds = size % 60;
  return seconds === 0
    ? `${sign}${hours}:${minutes}`
    : `${sign}${hours}:${minutes}:${padNumber(seconds, 2)}`;
};

/**
 * Reads an instant on the wall clock of a time zone: the calendar date ("yyyy-MM-dd"), the time
 * of day to the second ("HH:mm:ss"), the millisecond and how far that clock is ahead of UTC at
 * that moment. The inverse of `zonedTimeToInstant`: the company's day of a stored instant is
 * `instantToZonedTime(instant).date`.
 */
const instantToZonedTime = (
  date: Date | number,
  { timeZone = DEFAULT_TIME_ZONE }: TimeZoneOptions = {}
): ZonedTime => {
  const instant = readTimestamp(date, SOURCE);
  const parts = readWallClock(instant, timeZone, SOURCE);
  const millisecond = ((instant % SECOND_MS) + SECOND_MS) % SECOND_MS;
  // Every offset in the time zone database is a whole number of seconds, so the difference is
  // exact.
  const offsetSeconds = (utcTimeOf(parts) + millisecond - instant) / SECOND_MS;
  return {
    date: `${padNumber(parts.year, 4)}-${padNumber(parts.month, 2)}-${padNumber(parts.day, 2)}`,
    time: `${padNumber(parts.hour, 2)}:${padNumber(parts.minute, 2)}:${padNumber(parts.second, 2)}`,
    millisecond,
    offsetSeconds,
    offset: formatOffset(offsetSeconds),
  };
};

export default instantToZonedTime;
