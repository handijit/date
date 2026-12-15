import { afterEach, describe, expect, test, vi } from "vitest";

import formatShortDate from "../lib/modules/format-short-date";

const NOW = Date.UTC(2026, 11, 15, 11, 5); // 15 Aralık 2026, 14:05 in Istanbul

describe("formatShortDate", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test.each([
    [Date.UTC(2026, 0, 6, 9), "6 Oca"],
    [Date.UTC(2026, 1, 6, 9), "6 Şub"],
    [Date.UTC(2026, 2, 6, 9), "6 Mar"],
    [Date.UTC(2026, 3, 6, 9), "6 Nis"],
    [Date.UTC(2026, 4, 6, 9), "6 May"],
    [Date.UTC(2026, 5, 6, 9), "6 Haz"],
    [Date.UTC(2026, 6, 6, 9), "6 Tem"],
    [Date.UTC(2026, 7, 6, 9), "6 Ağu"],
    [Date.UTC(2026, 8, 6, 9), "6 Eyl"],
    [Date.UTC(2026, 9, 6, 9), "6 Eki"],
    [Date.UTC(2026, 10, 6, 9), "6 Kas"],
    [Date.UTC(2026, 11, 31, 9), "31 Ara"],
  ])("should write %j in the current year as %s", (date, expected) => {
    expect(formatShortDate(date, { now: NOW })).toBe(expected);
  });

  test("should add the year when it is not now's year, either way", () => {
    expect(formatShortDate(Date.UTC(2025, 10, 6, 9), { now: NOW })).toBe(
      "6 Kas 2025"
    );
    expect(formatShortDate(Date.UTC(2027, 0, 2, 9), { now: NOW })).toBe(
      "2 Oca 2027"
    );
    const early = new Date(0);
    early.setUTCFullYear(5, 0, 1);
    expect(formatShortDate(early, { now: NOW, timeZone: "UTC" })).toBe(
      "1 Oca 0005"
    );
  });

  test("should read both the date and now's year in the time zone", () => {
    // 31 Dec 2026 21:30 UTC is already 1 January 2027 in Istanbul.
    const newYear = Date.UTC(2026, 11, 31, 21, 30);
    expect(formatShortDate(newYear, { now: newYear })).toBe("1 Oca");
    expect(formatShortDate(newYear, { now: NOW })).toBe("1 Oca 2027");
    expect(formatShortDate(newYear, { now: NOW, timeZone: "UTC" })).toBe(
      "31 Ara"
    );
    expect(
      formatShortDate(NOW, { now: new Date(newYear), timeZone: "UTC" })
    ).toBe("15 Ara");
    expect(formatShortDate(NOW, { now: newYear })).toBe("15 Ara 2026");
  });

  test("should compare with the clock when now is not given", () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    expect(formatShortDate(Date.UTC(2026, 10, 6, 9))).toBe("6 Kas");
    expect(formatShortDate(new Date(Date.UTC(2025, 10, 6, 9)))).toBe(
      "6 Kas 2025"
    );
  });

  test.each([
    [NaN, "formatShortDate: received an invalid date"],
    [
      Infinity,
      "formatShortDate: the date is outside the supported years 0001 to 9999",
    ],
  ])("should throw a RangeError for the date %j", (date, message) => {
    expect(() => formatShortDate(date, { now: NOW })).toThrow(
      new RangeError(message)
    );
  });

  test("should throw for a now that is not an instant", () => {
    expect(() => formatShortDate(NOW, { now: new Date(NaN) })).toThrow(
      new RangeError("formatShortDate (now): received an invalid date")
    );
    expect(() =>
      formatShortDate(NOW, { now: "2026-12-15" as unknown as number })
    ).toThrow(
      new TypeError(
        "formatShortDate (now): expected a Date or a timestamp in milliseconds, received string"
      )
    );
  });

  test("should throw for a date that is not an instant or a bad time zone", () => {
    expect(() => formatShortDate("2026-11-06" as unknown as number)).toThrow(
      new TypeError(
        "formatShortDate: expected a Date or a timestamp in milliseconds, received string"
      )
    );
    expect(() => formatShortDate(NOW, { timeZone: "Mars/Olympus" })).toThrow(
      new RangeError(
        'formatShortDate: unknown time zone "Mars/Olympus", expected an IANA name like "Europe/Istanbul"'
      )
    );
  });
});
