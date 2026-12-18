import { describe, expect, test } from "vitest";

import endOfMonth from "../lib/modules/end-of-month";
import startOfMonth from "../lib/modules/start-of-month";

describe("startOfMonth and endOfMonth", () => {
  test.each([
    ["2026-11-18", "2026-11-01", "2026-11-30"],
    ["2026-02-01", "2026-02-01", "2026-02-28"],
    ["2028-02-10", "2028-02-01", "2028-02-29"],
    ["1900-02-10", "1900-02-01", "1900-02-28"],
    ["2000-02-10", "2000-02-01", "2000-02-29"],
    ["2026-12-31", "2026-12-01", "2026-12-31"],
    ["0001-01-05", "0001-01-01", "0001-01-31"],
    ["9999-12-05", "9999-12-01", "9999-12-31"],
  ])("should bound the month of %s by %s and %s", (date, start, end) => {
    expect(startOfMonth(date)).toBe(start);
    expect(endOfMonth(date)).toBe(end);
  });

  test.each(["2026-02-30", "2026-11", "2026-11-18T10:00", ""])(
    "should throw a RangeError for the calendar date %j",
    (date) => {
      expect(() => startOfMonth(date)).toThrow(RangeError);
      expect(() => endOfMonth(date)).toThrow(RangeError);
    }
  );

  test("should name the function in a TypeError", () => {
    expect(() => startOfMonth(1 as unknown as string)).toThrow(
      new TypeError(
        'startOfMonth: expected a calendar date string like "2026-11-10", received number'
      )
    );
    expect(() => endOfMonth(null as unknown as string)).toThrow(
      new TypeError(
        'endOfMonth: expected a calendar date string like "2026-11-10", received null'
      )
    );
  });
});
