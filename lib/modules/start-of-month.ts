import { readIsoDate } from "../helpers/calendar-day.helper";
import padNumber from "../helpers/pad-number.helper";

/** Returns the first day of a calendar date's month: "2026-11-18" → "2026-11-01". */
const startOfMonth = (date: string): string => {
  const { year, month } = readIsoDate(date, "startOfMonth");
  return `${padNumber(year, 4)}-${padNumber(month, 2)}-01`;
};

export default startOfMonth;
