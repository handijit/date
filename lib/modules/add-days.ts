import {
  DAY_MS,
  FIRST_DAY,
  isoDateOf,
  LAST_DAY,
  readIsoDate,
  utcMidnight,
} from "../helpers/calendar-day.helper";
import describeValue from "../helpers/describe-value.helper";

/**
 * Moves a calendar date ("yyyy-MM-dd") by a whole number of days, back when `days` is negative.
 * Calendar days have no time zone, so no daylight saving time can make a day 23 or 25 hours.
 */
const addDays = (date: string, days: number): string => {
  const start = utcMidnight(readIsoDate(date, "addDays"));
  if (typeof days !== "number") {
    throw new TypeError(
      `addDays: expected days to be a number, received ${describeValue(days)}`
    );
  }
  if (!Number.isSafeInteger(days)) {
    throw new RangeError(
      `addDays: expected days to be a whole number, received ${String(days)}`
    );
  }
  const result = start + days * DAY_MS;
  if (result < FIRST_DAY || result > LAST_DAY) {
    throw new RangeError(
      "addDays: the result is outside the supported years 0001 to 9999"
    );
  }
  return isoDateOf(result);
};

export default addDays;
