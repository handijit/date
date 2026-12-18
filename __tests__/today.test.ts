import { afterEach, describe, expect, test, vi } from "vitest";

import today from "../lib/modules/today";

describe("today", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test.each([
    [Date.UTC(2026, 11, 10, 20, 59), "2026-12-10"],
    [Date.UTC(2026, 11, 10, 21, 0), "2026-12-11"],
    [Date.UTC(2026, 11, 31, 21, 30), "2027-01-01"],
  ])("should read %d as the company's day %s", (now, expected) => {
    expect(today({ now })).toBe(expected);
    expect(today({ now: new Date(now) })).toBe(expected);
  });

  test("should read the day in another time zone", () => {
    const now = Date.UTC(2026, 11, 10, 23, 30);
    expect(today({ now, timeZone: "America/New_York" })).toBe("2026-12-10");
    expect(today({ now, timeZone: "Asia/Tokyo" })).toBe("2026-12-11");
  });

  test("should default to the current moment", () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.UTC(2026, 5, 30, 21, 0));
    expect(today()).toBe("2026-07-01");
  });

  test("should throw for an invalid now or time zone", () => {
    expect(() => today({ now: NaN })).toThrow(
      new RangeError("today (now): received an invalid date")
    );
    expect(() => today({ timeZone: "Mars/Olympus" })).toThrow(RangeError);
  });
});
