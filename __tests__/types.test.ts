import { describe, expect, expectTypeOf, test } from "vitest";

import {
  addDays,
  addMonths,
  addYears,
  DAY_NAMES,
  daysBetween,
  endOfMonth,
  formatDateTime,
  formatDueIn,
  formatRelativeTime,
  formatShortDate,
  getDaysInMonth,
  getIsoWeekday,
  instantToZonedTime,
  isTimeOfDay,
  MONTH_NAMES,
  startOfMonth,
  today,
  zonedTimeToInstant,
} from "../lib/index";
import type {
  FormatDateTimeOptions,
  FormatRelativeTimeOptions,
  RelativeToNowOptions,
  TimeZoneOptions,
  ZonedTime,
} from "../lib/index";

describe("type surface", () => {
  test("should keep the signatures of @handijit/tr 1.3.2", () => {
    expectTypeOf(addDays).toEqualTypeOf<
      (date: string, days: number) => string
    >();
    expectTypeOf(daysBetween).toEqualTypeOf<
      (from: string, to: string) => number
    >();
    expectTypeOf(getDaysInMonth).toEqualTypeOf<
      (year: number, month: number) => number
    >();
    expectTypeOf(getIsoWeekday).toEqualTypeOf<
      (date: Date | number | string, options?: TimeZoneOptions) => number
    >();
    expectTypeOf(zonedTimeToInstant).toEqualTypeOf<
      (date: string, time: string, options?: TimeZoneOptions) => number
    >();
    expectTypeOf(instantToZonedTime).toEqualTypeOf<
      (date: Date | number, options?: TimeZoneOptions) => ZonedTime
    >();
    // 1.1.0 widens the options with `style`; every 1.0 call still type-checks.
    expectTypeOf(formatDateTime).toEqualTypeOf<
      (date: Date | number, options?: FormatDateTimeOptions) => string
    >();
    expectTypeOf<TimeZoneOptions>().toExtend<FormatDateTimeOptions>();
    // 1.2.0
    // 1.3.0 widens the options with `maxDays`; every 1.2 call still type-checks.
    expectTypeOf(formatRelativeTime).toEqualTypeOf<
      (date: Date | number, options?: FormatRelativeTimeOptions) => string
    >();
    expectTypeOf<RelativeToNowOptions>().toExtend<FormatRelativeTimeOptions>();
    expectTypeOf(formatShortDate).toEqualTypeOf<
      (date: Date | number, options?: RelativeToNowOptions) => string
    >();
    expectTypeOf<RelativeToNowOptions["now"]>().toEqualTypeOf<
      Date | number | undefined
    >();
    expectTypeOf<TimeZoneOptions>().toExtend<RelativeToNowOptions>();
    expectTypeOf(isTimeOfDay).toEqualTypeOf<(value: unknown) => boolean>();
    // 1.3.0
    expectTypeOf(addMonths).toEqualTypeOf<
      (date: string, months: number) => string
    >();
    expectTypeOf(addYears).toEqualTypeOf<
      (date: string, years: number) => string
    >();
    expectTypeOf(startOfMonth).toEqualTypeOf<(date: string) => string>();
    expectTypeOf(endOfMonth).toEqualTypeOf<(date: string) => string>();
    expectTypeOf(today).toEqualTypeOf<
      (options?: RelativeToNowOptions) => string
    >();
    expectTypeOf(formatDueIn).toEqualTypeOf<
      (date: string, options?: RelativeToNowOptions) => string
    >();
    expectTypeOf<FormatDateTimeOptions["comma"]>().toEqualTypeOf<
      boolean | undefined
    >();
    expectTypeOf(DAY_NAMES).toEqualTypeOf<readonly string[]>();
    expectTypeOf(MONTH_NAMES).toEqualTypeOf<readonly string[]>();
  });

  test("should describe the zoned time read-only", () => {
    expectTypeOf<ZonedTime>().toEqualTypeOf<{
      readonly date: string;
      readonly time: string;
      readonly millisecond: number;
      readonly offsetSeconds: number;
      readonly offset: string;
    }>();
    expectTypeOf<TimeZoneOptions>().toEqualTypeOf<{ timeZone?: string }>();
    const rename = (zoned: ZonedTime): void => {
      // @ts-expect-error the fields are read-only
      zoned.date = "2026-01-01";
    };
    expectTypeOf(rename).parameter(0).toEqualTypeOf<ZonedTime>();
  });

  test("should refuse an instant where a calendar date is expected", () => {
    // @ts-expect-error a calendar date is a string; an instant needs a time zone first
    expect(() => addDays(new Date(0), 1)).toThrow(TypeError);
    // @ts-expect-error a calendar date string is not an instant
    expect(() => formatDateTime("2026-11-10")).toThrow(TypeError);
    // @ts-expect-error a calendar date string is not an instant
    expect(() => instantToZonedTime("2026-11-10")).toThrow(TypeError);
  });

  test("should refuse a time zone that is not a string", () => {
    // @ts-expect-error timeZone is a string
    expect(() => formatDateTime(0, { timeZone: 3 })).toThrow(TypeError);
    // @ts-expect-error the time zone is an option, not a positional argument
    expect(getIsoWeekday("2026-11-10", "UTC")).toBe(2);
  });

  test("should refuse a now that is not an instant", () => {
    // @ts-expect-error now is a Date or a timestamp, not a calendar date
    expect(() => formatShortDate(0, { now: "2026-12-15" })).toThrow(TypeError);
  });

  test("should keep the name lists read-only", () => {
    // @ts-expect-error the list is read-only
    expect(() => DAY_NAMES.push("Gün")).toThrow(TypeError);
  });
});
