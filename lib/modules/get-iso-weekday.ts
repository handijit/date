import { utcMidnight } from "../helpers/calendar-day.helper";
import {
  DEFAULT_TIME_ZONE,
  readCalendarDate,
} from "../helpers/zoned-date.helper";
import type { TimeZoneOptions } from "../types";

/**
 * Returns the day of the week a date falls on as ISO 8601 numbers it: 1 for Monday to 7 for
 * Sunday, the order of `DAY_NAMES`. A "yyyy-MM-dd" string is a calendar date already and
 * ignores `timeZone`; a `Date` or a timestamp is read in it.
 */
const getIsoWeekday = (
  date: Date | number | string,
  { timeZone = DEFAULT_TIME_ZONE }: TimeZoneOptions = {}
): number => {
  const calendarDay = readCalendarDate(date, timeZone, "getIsoWeekday");
  // getUTCDay counts from Sunday (0).
  return new Date(utcMidnight(calendarDay)).getUTCDay() || 7;
};

export default getIsoWeekday;
