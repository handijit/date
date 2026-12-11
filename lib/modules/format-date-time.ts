import padNumber from "../helpers/pad-number.helper";
import { DEFAULT_TIME_ZONE, readInstant } from "../helpers/zoned-date.helper";
import type { TimeZoneOptions } from "../types";

/** Writes an instant as "dd.MM.yyyy HH:mm" on the 24-hour clock of `timeZone`. */
const formatDateTime = (
  date: Date | number,
  { timeZone = DEFAULT_TIME_ZONE }: TimeZoneOptions = {}
): string => {
  const { year, month, day, hour, minute } = readInstant(
    date,
    timeZone,
    "formatDateTime"
  );
  return `${padNumber(day, 2)}.${padNumber(month, 2)}.${padNumber(year, 4)} ${padNumber(hour, 2)}:${padNumber(minute, 2)}`;
};

export default formatDateTime;
