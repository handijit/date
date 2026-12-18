import padNumber from "../helpers/pad-number.helper";
import {
  DEFAULT_TIME_ZONE,
  readTimestamp,
  readWallClock,
} from "../helpers/zoned-date.helper";
import type { RelativeToNowOptions } from "../types";

/**
 * Returns today's calendar date ("yyyy-MM-dd") on the wall clock of `timeZone`: the company's day
 * by default (Europe/Istanbul), whatever the zone of the server or the device.
 */
const today = ({
  timeZone = DEFAULT_TIME_ZONE,
  now = Date.now(),
}: RelativeToNowOptions = {}): string => {
  const { year, month, day } = readWallClock(
    readTimestamp(now, "today (now)"),
    timeZone,
    "today"
  );
  return `${padNumber(year, 4)}-${padNumber(month, 2)}-${padNumber(day, 2)}`;
};

export default today;
