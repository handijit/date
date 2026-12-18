import {
  DAY_MS,
  readIsoDate,
  utcMidnight,
} from "../helpers/calendar-day.helper";
import type { RelativeToNowOptions } from "../types";
import today from "./today";

/**
 * Writes how far a calendar date ("yyyy-MM-dd", a due or a renewal date) is from today in
 * Turkish: "bugün", "yarın", "3 gün sonra", "dün", "5 gün geçti". Today is the date of `now` in
 * `timeZone` (the company's day by default).
 */
const formatDueIn = (
  date: string,
  options: RelativeToNowOptions = {}
): string => {
  const due = utcMidnight(readIsoDate(date, "formatDueIn"));
  const days =
    (due - utcMidnight(readIsoDate(today(options), "formatDueIn"))) / DAY_MS;
  if (days === 0) return "bugün";
  if (days === 1) return "yarın";
  if (days === -1) return "dün";
  return days > 0 ? `${days} gün sonra` : `${-days} gün geçti`;
};

export default formatDueIn;
