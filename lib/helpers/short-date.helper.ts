import type { CalendarDate } from "../types";
import padNumber from "./pad-number.helper";

// The three-letter Turkish month abbreviations (TDK, CLDR "tr"), January first.
const SHORT_MONTH_NAMES = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
];

/** Writes a calendar date as "6 Kas", or "6 Kas 2025" when its year is not `currentYear`. */
const writeShortDate = (
  { year, month, day }: CalendarDate,
  currentYear: number
): string => {
  const dayAndMonth = `${day} ${SHORT_MONTH_NAMES[month - 1] as string}`;
  return year === currentYear
    ? dayAndMonth
    : `${dayAndMonth} ${padNumber(year, 4)}`;
};

export default writeShortDate;
