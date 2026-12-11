import { describe, expect, test } from "vitest";

import DAY_NAMES from "../lib/modules/day-names";
import getIsoWeekday from "../lib/modules/get-iso-weekday";

describe("getIsoWeekday", () => {
  test.each([
    ["2026-11-09", 1],
    ["2026-11-10", 2],
    ["2026-11-14", 6],
    ["2026-11-15", 7],
    ["2028-02-29", 2],
    ["0001-01-01", 1],
    ["9999-12-31", 5],
    ["1582-10-04", 1],
    ["1582-10-15", 5],
  ])("should read the calendar date %s as %d", (date, expected) => {
    expect(getIsoWeekday(date)).toBe(expected);
  });

  test("should take a calendar date as written, whatever the time zone", () => {
    expect(
      getIsoWeekday("2026-11-15", { timeZone: "Pacific/Kiritimati" })
    ).toBe(7);
    expect(getIsoWeekday("2026-11-15", { timeZone: "Etc/GMT+12" })).toBe(7);
  });

  test("should read an instant in Istanbul by default", () => {
    // Sunday 22:30 in UTC is Monday 01:30 in Istanbul.
    const instant = Date.UTC(2026, 10, 15, 22, 30);
    expect(getIsoWeekday(instant)).toBe(1);
    expect(getIsoWeekday(new Date(instant))).toBe(1);
    expect(getIsoWeekday(instant, { timeZone: "UTC" })).toBe(7);
    expect(getIsoWeekday(instant, { timeZone: undefined })).toBe(1);
  });

  test("should follow the day line", () => {
    const instant = Date.UTC(2026, 10, 15, 11, 0);
    expect(getIsoWeekday(instant, { timeZone: "Pacific/Kiritimati" })).toBe(1);
    expect(getIsoWeekday(instant, { timeZone: "Pacific/Pago_Pago" })).toBe(7);
  });

  test("should index DAY_NAMES", () => {
    expect(DAY_NAMES[getIsoWeekday("2026-11-10") - 1]).toBe("Salı");
  });

  test("should name the function in its errors", () => {
    expect(() => getIsoWeekday("2026-02-30")).toThrow(
      'getIsoWeekday: expected a real calendar date like "2026-11-10", received "2026-02-30"'
    );
    expect(() => getIsoWeekday(new Date(NaN))).toThrow(
      new RangeError("getIsoWeekday: received an invalid date")
    );
    expect(() => getIsoWeekday(0, { timeZone: "Mars/Olympus" })).toThrow(
      RangeError
    );
    expect(() => getIsoWeekday(null as unknown as number)).toThrow(TypeError);
  });
});
