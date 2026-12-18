import { describe, expect, test } from "vitest";

import addMonths from "../lib/modules/add-months";
import addYears from "../lib/modules/add-years";

describe("addMonths", () => {
  test.each([
    ["2026-01-31", 1, "2026-02-28"],
    ["2028-01-31", 1, "2028-02-29"],
    ["2026-03-31", -1, "2026-02-28"],
    ["2026-05-31", 1, "2026-06-30"],
    ["2026-11-15", 2, "2027-01-15"],
    ["2026-01-15", -1, "2025-12-15"],
    ["2026-01-15", -13, "2024-12-15"],
    ["2026-11-10", 0, "2026-11-10"],
    ["2026-11-10", -0, "2026-11-10"],
    ["2026-12-01", 24, "2028-12-01"],
    ["0001-01-31", 1, "0001-02-28"],
    ["9999-11-30", 1, "9999-12-30"],
    ["0001-12-31", -11, "0001-01-31"],
  ])("should move %s by %d months to %s", (date, months, expected) => {
    expect(addMonths(date, months)).toBe(expected);
  });

  test("should not drift when steps are chained from the same start", () => {
    const start = "2026-01-31";
    expect(
      Array.from({ length: 4 }, (_, i) => addMonths(start, i + 1))
    ).toEqual(["2026-02-28", "2026-03-31", "2026-04-30", "2026-05-31"]);
  });

  test.each([
    ["0001-01-01", -1],
    ["9999-12-31", 1],
    ["2026-01-01", 2 ** 53 - 1],
    ["2026-01-01", -(2 ** 53 - 1)],
  ])(
    "should throw a RangeError when %s moved by %d leaves 0001 to 9999",
    (date, months) => {
      expect(() => addMonths(date, months)).toThrow(
        new RangeError(
          "addMonths: the result is outside the supported years 0001 to 9999"
        )
      );
    }
  );

  test.each([1.5, NaN, Infinity, 2 ** 53])(
    "should throw a RangeError for %d months",
    (months) => {
      expect(() => addMonths("2026-11-10", months)).toThrow(
        new RangeError(
          `addMonths: expected months to be a whole number, received ${String(months)}`
        )
      );
    }
  );

  test.each([
    ["1", "string"],
    [null, "null"],
  ])("should throw a TypeError for months %s (%s)", (months, name) => {
    expect(() => addMonths("2026-11-10", months as unknown as number)).toThrow(
      new TypeError(
        `addMonths: expected months to be a number, received ${name}`
      )
    );
  });

  test.each(["2026-02-30", "2026-1-1", "2026-01-01T00:00", ""])(
    "should throw a RangeError for the calendar date %j",
    (date) => {
      expect(() => addMonths(date, 1)).toThrow(RangeError);
    }
  );

  test("should throw a TypeError for a date that is not a string", () => {
    expect(() => addMonths(new Date(0) as unknown as string, 1)).toThrow(
      new TypeError(
        'addMonths: expected a calendar date string like "2026-11-10", received object'
      )
    );
  });
});

describe("addYears", () => {
  test.each([
    ["2028-02-29", 1, "2029-02-28"],
    ["2028-02-29", 4, "2032-02-29"],
    ["2028-02-29", -1, "2027-02-28"],
    ["2026-11-10", -10, "2016-11-10"],
    ["2026-11-10", 0, "2026-11-10"],
  ])("should move %s by %d years to %s", (date, years, expected) => {
    expect(addYears(date, years)).toBe(expected);
  });

  test.each([
    ["9999-01-01", 1],
    ["0001-12-31", -1],
    ["2026-01-01", 2 ** 53 - 1],
  ])(
    "should throw a RangeError when %s moved by %d leaves 0001 to 9999",
    (date, years) => {
      expect(() => addYears(date, years)).toThrow(
        new RangeError(
          "addYears: the result is outside the supported years 0001 to 9999"
        )
      );
    }
  );

  test("should name years in its errors", () => {
    expect(() => addYears("2026-11-10", 0.5)).toThrow(
      new RangeError(
        "addYears: expected years to be a whole number, received 0.5"
      )
    );
    expect(() => addYears("2026-11-10", "1" as unknown as number)).toThrow(
      new TypeError("addYears: expected years to be a number, received string")
    );
  });
});
