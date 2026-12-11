import {
  DAY_MS,
  readIsoDate,
  utcMidnight,
} from "../helpers/calendar-day.helper";

/**
 * Counts the days from one calendar date to another ("yyyy-MM-dd"): positive when `to` comes
 * later, negative when it comes first, 0 for the same day.
 */
const daysBetween = (from: string, to: string): number => {
  const start = utcMidnight(readIsoDate(from, "daysBetween"));
  const end = utcMidnight(readIsoDate(to, "daysBetween"));
  // Both are UTC midnights, so the difference is an exact multiple of a day.
  return (end - start) / DAY_MS;
};

export default daysBetween;
