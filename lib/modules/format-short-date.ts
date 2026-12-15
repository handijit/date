import writeShortDate from "../helpers/short-date.helper";
import {
  DEFAULT_TIME_ZONE,
  readInstant,
  readTimestamp,
} from "../helpers/zoned-date.helper";
import type { RelativeToNowOptions } from "../types";

const SOURCE = "formatShortDate";

/**
 * Writes the calendar date of an instant in `timeZone` with the abbreviated Turkish month: "6 Kas",
 * with the year ("6 Kas 2025") when it is not the year `now` has in that zone.
 */
const formatShortDate = (
  date: Date | number,
  { timeZone = DEFAULT_TIME_ZONE, now = Date.now() }: RelativeToNowOptions = {}
): string => {
  const wallClock = readInstant(date, timeZone, SOURCE);
  const current = readInstant(
    readTimestamp(now, `${SOURCE} (now)`),
    timeZone,
    SOURCE
  );
  return writeShortDate(wallClock, current.year);
};

export default formatShortDate;
