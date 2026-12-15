import { describe, expect, test } from "vitest";

import * as api from "../lib/index";

const EXPECTED_FUNCTIONS = [
  "addDays",
  "daysBetween",
  "formatDateTime",
  "formatRelativeTime",
  "formatShortDate",
  "getDaysInMonth",
  "getIsoWeekday",
  "instantToZonedTime",
  "isTimeOfDay",
  "zonedTimeToInstant",
] as const;
const EXPECTED_CONSTANTS = ["DAY_NAMES", "MONTH_NAMES"] as const;

describe("public entry point", () => {
  test("should expose every documented function", () => {
    for (const name of EXPECTED_FUNCTIONS) {
      expect(typeof api[name]).toBe("function");
    }
  });

  test("should expose the name lists as frozen arrays", () => {
    for (const name of EXPECTED_CONSTANTS) {
      expect(Array.isArray(api[name])).toBe(true);
      expect(Object.isFrozen(api[name])).toBe(true);
    }
  });

  test("should expose exactly the documented surface", () => {
    expect(Object.keys(api).sort()).toEqual(
      [...EXPECTED_FUNCTIONS, ...EXPECTED_CONSTANTS].sort()
    );
  });

  test("should work through the barrel", () => {
    const start = api.addDays("2026-03-28", 1);
    expect(api.DAY_NAMES[api.getIsoWeekday(start) - 1]).toBe("Pazar");
    const at = api.zonedTimeToInstant(start, "02:30", {
      timeZone: "Europe/Berlin",
    });
    expect(api.formatDateTime(at, { timeZone: "Europe/Berlin" })).toBe(
      "29.03.2026 03:30"
    );
    expect(api.instantToZonedTime(at).date).toBe(start);
    expect(api.daysBetween(start, "2026-04-01")).toBe(3);
    expect(api.getDaysInMonth(2026, 3)).toBe(31);
    expect(api.MONTH_NAMES[2]).toBe("Mart");
    expect(api.isTimeOfDay("02:30")).toBe(true);
    expect(api.formatRelativeTime(at - 3 * 3_600_000, { now: at })).toBe(
      "3 saat önce"
    );
    expect(api.formatShortDate(at, { now: at })).toBe("29 Mar");
  });
});
