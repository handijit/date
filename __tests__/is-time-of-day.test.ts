import { describe, expect, test } from "vitest";

import isTimeOfDay from "../lib/modules/is-time-of-day";

describe("isTimeOfDay", () => {
  test.each(["00:00", "09:30", "12:00", "19:59", "23:59"])(
    "should accept %j",
    (value) => {
      expect(isTimeOfDay(value)).toBe(true);
    }
  );

  test.each([
    "24:00",
    "9:30",
    "09:60",
    "09:30:00",
    "0930",
    "09.30",
    " 09:30",
    "09:30\n",
    "２３:00",
    "",
    930,
    null,
    undefined,
    new Date(0),
    ["09:30"],
    { toString: () => "09:30" },
  ])("should reject %j", (value) => {
    expect(isTimeOfDay(value)).toBe(false);
  });
});
