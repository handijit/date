const TIME_OF_DAY = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Tells whether a value is a time of day written "HH:mm" on the 24-hour clock, from "00:00" to
 * "23:59": what an `<input type="time">` holds.
 */
const isTimeOfDay = (value: unknown): boolean =>
  typeof value === "string" && TIME_OF_DAY.test(value);

export default isTimeOfDay;
