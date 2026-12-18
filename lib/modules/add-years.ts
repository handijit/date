import { moveMonths } from "./add-months";

/**
 * Moves a calendar date ("yyyy-MM-dd") by whole years, back when `years` is negative. 29 February
 * in a year without one is clamped to 28 February.
 */
const addYears = (date: string, years: number): string =>
  moveMonths(date, years, 12, "addYears", "years");

export default addYears;
