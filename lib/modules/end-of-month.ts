import { lastDayOfMonth } from "../helpers/calendar.helper";
import { readIsoDate } from "../helpers/calendar-day.helper";
import padNumber from "../helpers/pad-number.helper";

/** Returns the last day of a calendar date's month: "2028-02-10" → "2028-02-29". */
const endOfMonth = (date: string): string => {
  const { year, month } = readIsoDate(date, "endOfMonth");
  return `${padNumber(year, 4)}-${padNumber(month, 2)}-${padNumber(lastDayOfMonth(year, month), 2)}`;
};

export default endOfMonth;
