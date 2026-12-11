import { lastDayOfMonth } from "../helpers/calendar.helper";
import describeValue from "../helpers/describe-value.helper";

/** Returns how many days a month has: 28 to 31, February 29 in a leap year. */
const getDaysInMonth = (year: number, month: number): number => {
  if (typeof year !== "number" || typeof month !== "number") {
    throw new TypeError(
      `getDaysInMonth: expected the year and the month as numbers, received ${describeValue(year)} and ${describeValue(month)}`
    );
  }
  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new RangeError(
      `getDaysInMonth: expected a year from 1 to 9999, received ${String(year)}`
    );
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError(
      `getDaysInMonth: expected a month from 1 to 12, received ${String(month)}`
    );
  }
  return lastDayOfMonth(year, month);
};

export default getDaysInMonth;
