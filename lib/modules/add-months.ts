import { lastDayOfMonth } from "../helpers/calendar.helper";
import { readIsoDate } from "../helpers/calendar-day.helper";
import describeValue from "../helpers/describe-value.helper";
import padNumber from "../helpers/pad-number.helper";

/**
 * Moves a calendar date by whole steps of `stepMonths` months (1 for months, 12 for years),
 * keeping the day or clamping it to the target month's last day.
 */
const moveMonths = (
  date: string,
  steps: number,
  stepMonths: number,
  source: string,
  unit: string
): string => {
  const { year, month, day } = readIsoDate(date, source);
  if (typeof steps !== "number") {
    throw new TypeError(
      `${source}: expected ${unit} to be a number, received ${describeValue(steps)}`
    );
  }
  if (!Number.isSafeInteger(steps)) {
    throw new RangeError(
      `${source}: expected ${unit} to be a whole number, received ${String(steps)}`
    );
  }
  // A month count past the safe integers still lands far outside the supported years.
  const index = year * 12 + (month - 1) + steps * stepMonths;
  const targetYear = Math.floor(index / 12);
  if (targetYear < 1 || targetYear > 9999) {
    throw new RangeError(
      `${source}: the result is outside the supported years 0001 to 9999`
    );
  }
  const targetMonth = index - targetYear * 12 + 1;
  const targetDay = Math.min(day, lastDayOfMonth(targetYear, targetMonth));
  return `${padNumber(targetYear, 4)}-${padNumber(targetMonth, 2)}-${padNumber(targetDay, 2)}`;
};

/**
 * Moves a calendar date ("yyyy-MM-dd") by whole months, back when `months` is negative. A day the
 * target month does not have is clamped to its last day: 31 January + 1 month is 28 (or 29)
 * February, never 3 March.
 */
const addMonths = (date: string, months: number): string =>
  moveMonths(date, months, 1, "addMonths", "months");

export default addMonths;
export { moveMonths };
