import { existsSync, readFileSync } from "node:fs";
import { posix } from "node:path";

import { afterEach, describe, expect, test, vi } from "vitest";

import type * as DateApi from "../lib/index";

// The React Native (Hermes) environment table of REACT_NATIVE_APP.md section 19: what the
// entries an app may import must not reach. Read from the source, following its relative imports.
const LIB = new URL("../lib/", import.meta.url);

/** A source file without its comments, so a remark about `window` is not a use of it. */
const codeOf = (file: string): string =>
  readFileSync(new URL(file, LIB), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

/** Every source file an entry loads, through its relative imports. */
const reachableFrom = (entry: string): string[] => {
  const seen = new Set<string>();
  const visit = (file: string): void => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const [, specifier] of codeOf(file).matchAll(
      /from\s+"(\.{1,2}\/[^"]+)"/g
    )) {
      const target = posix.normalize(
        posix.join(posix.dirname(file), specifier as string)
      );
      visit(
        existsSync(new URL(`${target}.ts`, LIB))
          ? `${target}.ts`
          : `${target}/index.ts`
      );
    }
  };
  visit(entry);
  return [...seen].sort();
};

/** What Hermes and React Native do not have (section 19), as patterns over the code. */
const FORBIDDEN: [string, RegExp][] = [
  [
    "the DOM",
    /\b(window|document|navigator|localStorage|sessionStorage|HTMLElement)\b/,
  ],
  [
    "Node",
    /\b(process|Buffer|require|__dirname|__filename|setImmediate)\b|["']node:/,
  ],
  [
    "Intl.PluralRules and the like",
    /Intl\.(PluralRules|RelativeTimeFormat|ListFormat|Segmenter|DisplayNames)/,
  ],
  ["FormData.entries and URL.createObjectURL", /\bFormData\b|createObjectURL/],
  [
    "locale-dependent built-ins",
    /\.(toLocaleString|toLocaleDateString|toLocaleTimeString|localeCompare)\(/,
  ],
];

/** The one Intl member the package uses; Hermes has it on iOS and Android. */
const ALLOWED_INTL = ["DateTimeFormat"];

const RealDateTimeFormat = Intl.DateTimeFormat;
type Part = Intl.DateTimeFormatPart;

/** A fresh copy of the package, so no formatter is cached from an earlier test. */
const loadWith = async (
  reshape: (parts: Part[]) => Part[]
): Promise<typeof DateApi> => {
  // A function, not an arrow: the package constructs it with `new`.
  vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function (
    locale?: string | string[],
    options?: Intl.DateTimeFormatOptions
  ) {
    const real = new RealDateTimeFormat(locale, options);
    return {
      formatToParts: (date: number) => reshape(real.formatToParts(date)),
    };
  } as unknown as typeof Intl.DateTimeFormat);
  vi.resetModules();
  return import("../lib/index");
};

/** What an engine that ignores `hourCycle: "h23"` answers: en-US's 12-hour clock. */
const twelveHour = (parts: Part[]): Part[] => {
  const hour = Number(parts.find(({ type }) => type === "hour")?.value);
  return [
    ...parts.map((part) =>
      part.type === "hour"
        ? { ...part, value: String(hour % 12 === 0 ? 12 : hour % 12) }
        : part
    ),
    { type: "literal", value: " " },
    { type: "dayPeriod", value: hour < 12 ? "AM" : "PM" },
  ];
};

describe("React Native (Hermes) support", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("the entry should reach nothing Hermes lacks", () => {
    const files = reachableFrom("index.ts");
    expect(files).toContain("helpers/zone-formatter.helper.ts");
    for (const file of files) {
      const code = codeOf(file);
      for (const [what, pattern] of FORBIDDEN) {
        expect(pattern.test(code), `${file} uses ${what}`).toBe(false);
      }
      for (const [, member] of code.matchAll(/\bIntl\.(\w+)/g)) {
        expect(ALLOWED_INTL, `${file} uses Intl.${member}`).toContain(member);
      }
    }
  });

  test.each([
    ["2026-11-12T00:00:05Z", "03:00:05"],
    ["2026-11-12T09:30:00Z", "12:30:00"],
    ["2026-11-12T21:00:00Z", "00:00:00"],
    ["2026-11-12T20:59:59Z", "23:59:59"],
  ])(
    "should read %s right from an engine on a 12-hour clock",
    async (instant, time) => {
      const { instantToZonedTime } = await loadWith(twelveHour);
      expect(instantToZonedTime(new Date(instant)).time).toBe(time);
    }
  );

  test("should read midnight written as 24 (the h24 bug) as 00", async () => {
    const { instantToZonedTime } = await loadWith((parts) =>
      parts.map((part) =>
        part.type === "hour" && part.value === "00"
          ? { ...part, value: "24" }
          : part
      )
    );
    expect(instantToZonedTime(new Date("2026-11-12T21:00:00Z"))).toMatchObject({
      date: "2026-11-13",
      time: "00:00:00",
    });
  });

  test.each([
    [
      "a missing field",
      (parts: Part[]) => parts.filter(({ type }) => type !== "minute"),
    ],
    [
      "foreign digits",
      (parts: Part[]) =>
        parts.map((part) =>
          part.type === "day" ? { ...part, value: "١٢" } : part
        ),
    ],
    [
      "an unknown day period",
      (parts: Part[]) => [
        ...parts,
        { type: "dayPeriod" as const, value: "noon" },
      ],
    ],
  ])(
    "should fail loudly on %s, never with a wrong time",
    async (_label, reshape) => {
      const { instantToZonedTime } = await loadWith(reshape);
      expect(() =>
        instantToZonedTime(new Date("2026-11-12T09:30:00Z"))
      ).toThrow(
        /^instantToZonedTime: the platform's Intl.DateTimeFormat answered with a date this package cannot read \(\w+\)$/
      );
    }
  );
});
