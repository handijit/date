import { DAY_MS } from "../helpers/calendar-day.helper";
import describeValue from "../helpers/describe-value.helper";
import writeShortDate from "../helpers/short-date.helper";
import utcTimeOf from "../helpers/utc-time.helper";
import {
  DEFAULT_TIME_ZONE,
  readTimestamp,
  readWallClock,
} from "../helpers/zoned-date.helper";
import type { CalendarDate, FormatRelativeTimeOptions } from "../types";

const SOURCE = "formatRelativeTime";
const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
// By default "6 gün önce" is the last relative day; a week or more away is written as a date.
const DEFAULT_MAX_DAYS = 6;

/** The UTC midnight of the date a wall clock shows, so dates subtract to whole days. */
const midnightOf = ({ year, month, day }: CalendarDate): number =>
  utcTimeOf({ year, month, day });

/**
 * Writes how far an instant is from `now` in Turkish: "az önce", "5 dakika önce", "3 saat önce",
 * "dün", "3 gün önce" (and "5 dakika sonra", "yarın", "3 gün sonra" ahead); a week or more away
 * it is the short date of `formatShortDate`; `maxDays` moves that edge (30: "30 gün önce" is still
 * relative). Days are calendar days in `timeZone`.
 */
const formatRelativeTime = (
  date: Date | number,
  {
    timeZone = DEFAULT_TIME_ZONE,
    now = Date.now(),
    maxDays = DEFAULT_MAX_DAYS,
  }: FormatRelativeTimeOptions = {}
): string => {
  if (typeof maxDays !== "number") {
    throw new TypeError(
      `${SOURCE}: expected maxDays to be a number, received ${describeValue(maxDays)}`
    );
  }
  if (!Number.isSafeInteger(maxDays) || maxDays < 1) {
    throw new RangeError(
      `${SOURCE}: expected maxDays to be a whole number from 1, received ${String(maxDays)}`
    );
  }
  const instant = readTimestamp(date, SOURCE);
  const current = readTimestamp(now, `${SOURCE} (now)`);
  // Both are read even when only the elapsed time is needed, so a bad time zone always throws.
  const wallClock = readWallClock(instant, timeZone, SOURCE);
  const today = readWallClock(current, timeZone, SOURCE);

  const elapsed = current - instant;
  const size = Math.abs(elapsed);
  const direction = elapsed < 0 ? "sonra" : "önce";
  // Within a minute either way is "az önce": a server's clock a few seconds ahead of the device's
  // must not make a message just sent read "in a moment".
  if (size < MINUTE_MS) return "az önce";
  if (size < HOUR_MS)
    return `${Math.floor(size / MINUTE_MS)} dakika ${direction}`;
  if (size < DAY_MS) return `${Math.floor(size / HOUR_MS)} saat ${direction}`;

  // A day of 25 hours (a clock set back) can hold 24 hours on one date: that is still a day away.
  const days = Math.max(
    1,
    Math.abs(midnightOf(today) - midnightOf(wallClock)) / DAY_MS
  );
  if (days === 1) return elapsed < 0 ? "yarın" : "dün";
  if (days <= maxDays) return `${days} gün ${direction}`;
  return writeShortDate(wallClock, today.year);
};

export default formatRelativeTime;
