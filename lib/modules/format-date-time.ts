import describeValue from "../helpers/describe-value.helper";
import padNumber from "../helpers/pad-number.helper";
import { DEFAULT_TIME_ZONE, readInstant } from "../helpers/zoned-date.helper";
import type { FormatDateTimeOptions } from "../types";
import MONTH_NAMES from "./month-names";

/**
 * Writes an instant on the 24-hour clock of `timeZone`: "dd.MM.yyyy HH:mm" (`style: "short"`, the
 * default) or "d MMMM yyyy, HH:mm" with the Turkish month name (`style: "long"`); `comma: false`
 * drops the long form's comma, "d MMMM yyyy HH:mm".
 */
const formatDateTime = (
  date: Date | number,
  {
    timeZone = DEFAULT_TIME_ZONE,
    style = "short",
    comma = true,
  }: FormatDateTimeOptions = {}
): string => {
  if (style !== "short" && style !== "long") {
    // Checked at run time: a JavaScript caller can pass anything.
    const received: unknown = style;
    throw new RangeError(
      `formatDateTime: expected style to be "short" or "long", received ${
        typeof received === "string"
          ? JSON.stringify(received.slice(0, 32))
          : describeValue(received)
      }`
    );
  }
  if (typeof comma !== "boolean") {
    throw new TypeError(
      `formatDateTime: expected comma to be a boolean, received ${describeValue(comma)}`
    );
  }
  const { year, month, day, hour, minute } = readInstant(
    date,
    timeZone,
    "formatDateTime"
  );
  const time = `${padNumber(hour, 2)}:${padNumber(minute, 2)}`;
  return style === "long"
    ? `${day} ${MONTH_NAMES[month - 1]} ${padNumber(year, 4)}${comma ? "," : ""} ${time}`
    : `${padNumber(day, 2)}.${padNumber(month, 2)}.${padNumber(year, 4)} ${time}`;
};

export default formatDateTime;
