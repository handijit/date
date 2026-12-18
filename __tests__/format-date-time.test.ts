import { runInNewContext } from "node:vm";

import { describe, expect, test } from "vitest";

import formatDateTime from "../lib/modules/format-date-time";

describe("formatDateTime", () => {
  test.each([
    [new Date("2026-11-10T11:30:00Z"), undefined, "10.11.2026 14:30"],
    [new Date("2026-11-10T11:30:00Z"), "Europe/Berlin", "10.11.2026 12:30"],
    [new Date("2026-07-10T11:30:00Z"), "Europe/Berlin", "10.07.2026 13:30"],
    [new Date("2026-11-10T21:30:00Z"), undefined, "11.11.2026 00:30"],
    [0, undefined, "01.01.1970 02:00"],
    [0, "UTC", "01.01.1970 00:00"],
    [Date.UTC(2026, 10, 10, 11, 30, 59, 999), "UTC", "10.11.2026 11:30"],
    [Date.UTC(2026, 10, 10, 0, 0), "UTC", "10.11.2026 00:00"],
    [Date.UTC(2026, 10, 10, 11, 30), "Asia/Kathmandu", "10.11.2026 17:15"],
    [Date.UTC(2026, 10, 10, 11, 30), "America/St_Johns", "10.11.2026 08:00"],
  ])("should write %j in %s as %s", (date, timeZone, expected) => {
    expect(formatDateTime(date, { timeZone })).toBe(expected);
  });

  test("should write Istanbul's local mean time to the minute", () => {
    // +01:55:52 until 1880: 10:04:08 UTC is 12:00:00 on the wall.
    expect(formatDateTime(Date.UTC(1850, 0, 1, 10, 4, 8))).toBe(
      "01.01.1850 12:00"
    );
  });

  test("should write both readings of the hour Berlin goes back", () => {
    const first = Date.UTC(2026, 9, 25, 0, 30);
    const second = Date.UTC(2026, 9, 25, 1, 30);
    const options = { timeZone: "Europe/Berlin" };
    expect(formatDateTime(first, options)).toBe("25.10.2026 02:30");
    expect(formatDateTime(second, options)).toBe("25.10.2026 02:30");
  });

  test("should pad the first years and reach the last ones", () => {
    const early = new Date(0);
    early.setUTCFullYear(5, 0, 1);
    expect(formatDateTime(early, { timeZone: "UTC" })).toBe("01.01.0005 00:00");
    expect(formatDateTime(-62135510400000, { timeZone: "Etc/GMT+12" })).toBe(
      "01.01.0001 12:00"
    );
    expect(formatDateTime(253402214399999, { timeZone: "Etc/GMT-14" })).toBe(
      "31.12.9999 13:59"
    );
  });

  test("should read a Date from another realm", () => {
    const foreign = runInNewContext("new Date(0)") as Date;
    expect(foreign instanceof Date).toBe(false);
    expect(formatDateTime(foreign, { timeZone: "UTC" })).toBe(
      "01.01.1970 00:00"
    );
  });

  test.each([
    [new Date(NaN), "formatDateTime: received an invalid date"],
    [NaN, "formatDateTime: received an invalid date"],
    [
      Infinity,
      "formatDateTime: the date is outside the supported years 0001 to 9999",
    ],
    [
      -Infinity,
      "formatDateTime: the date is outside the supported years 0001 to 9999",
    ],
    [
      8.64e15,
      "formatDateTime: the date is outside the supported years 0001 to 9999",
    ],
    [
      -62135510400001,
      "formatDateTime: the date is outside the supported years 0001 to 9999",
    ],
    [
      253402214400000,
      "formatDateTime: the date is outside the supported years 0001 to 9999",
    ],
  ])("should throw a RangeError for %j", (date, message) => {
    expect(() => formatDateTime(date)).toThrow(new RangeError(message));
  });

  test.each([
    ["2026-11-10", "string"],
    [null, "null"],
    [undefined, "undefined"],
    [{ getTime: () => 0 }, "object"],
    [10n, "bigint"],
  ])("should throw a TypeError for a %s", (date, name) => {
    expect(() => formatDateTime(date as unknown as Date)).toThrow(
      new TypeError(
        `formatDateTime: expected a Date or a timestamp in milliseconds, received ${name}`
      )
    );
  });

  test.each([
    [5, "number"],
    [null, "null"],
  ])("should throw a TypeError for the time zone %j", (timeZone, name) => {
    expect(() =>
      formatDateTime(0, { timeZone: timeZone as unknown as string })
    ).toThrow(
      new TypeError(
        `formatDateTime: expected timeZone to be a string, received ${name}`
      )
    );
  });

  test("should throw a RangeError for an unknown time zone", () => {
    expect(() => formatDateTime(0, { timeZone: "Mars/Olympus" })).toThrow(
      new RangeError(
        'formatDateTime: unknown time zone "Mars/Olympus", expected an IANA name like "Europe/Istanbul"'
      )
    );
  });

  describe("style", () => {
    test.each([
      [Date.UTC(2026, 11, 15, 11, 5), "15 Aralık 2026, 14:05"],
      [Date.UTC(2026, 0, 4, 21, 30), "5 Ocak 2026, 00:30"],
      [Date.UTC(2026, 1, 28, 6, 0), "28 Şubat 2026, 09:00"],
      [Date.UTC(2026, 7, 31, 20, 59), "31 Ağustos 2026, 23:59"],
    ])("should write %j long in Istanbul as %s", (date, expected) => {
      expect(formatDateTime(date, { style: "long" })).toBe(expected);
    });

    test("should write the long form in the given zone and keep short the default", () => {
      const at = Date.UTC(2026, 11, 15, 11, 5);
      expect(
        formatDateTime(at, { style: "long", timeZone: "Europe/Berlin" })
      ).toBe("15 Aralık 2026, 12:05");
      expect(formatDateTime(at, { style: "short" })).toBe("15.12.2026 14:05");
      expect(formatDateTime(at, { style: undefined })).toBe("15.12.2026 14:05");
    });

    test.each([
      ["medium", 'received "medium"'],
      ["", 'received ""'],
      [`x${"y".repeat(40)}`, `received "x${"y".repeat(31)}"`],
      [1, "received number"],
      [null, "received null"],
    ])("should throw a RangeError for the style %j", (style, tail) => {
      expect(() =>
        formatDateTime(0, { style: style as unknown as "long" })
      ).toThrow(
        new RangeError(
          `formatDateTime: expected style to be "short" or "long", ${tail}`
        )
      );
    });

    test("should drop the comma of the long form when comma is false", () => {
      const at = Date.UTC(2026, 10, 1, 14, 45);
      expect(formatDateTime(at, { style: "long", comma: false })).toBe(
        "1 Kasım 2026 17:45"
      );
      expect(formatDateTime(at, { style: "long", comma: true })).toBe(
        "1 Kasım 2026, 17:45"
      );
      expect(formatDateTime(at, { comma: false })).toBe("01.11.2026 17:45");
    });

    test.each([
      ["no", "string"],
      [null, "null"],
      [0, "number"],
    ])("should throw a TypeError for comma %j", (comma, name) => {
      expect(() =>
        formatDateTime(0, { comma: comma as unknown as boolean })
      ).toThrow(
        new TypeError(
          `formatDateTime: expected comma to be a boolean, received ${name}`
        )
      );
    });
  });
});
