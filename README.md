# @handijitcom/date

[![npm](https://img.shields.io/npm/v/@handijitcom/date)](https://www.npmjs.com/package/@handijitcom/date)
[![downloads](https://img.shields.io/npm/dm/@handijitcom/date)](https://www.npmjs.com/package/@handijitcom/date)
[![license](https://img.shields.io/npm/l/@handijitcom/date)](./LICENSE)

> The date and time zone functions of `@handijit/tr` 1.3.2, in a package of their own. See
> [Migrating from @handijit/tr](#migrating-from-handijittr).

Calendar dates and time zones for Han Dijit's programs. A business date (an invoice date, a due
date, a day off) is a `"yyyy-MM-dd"` string with no time zone, and days are counted on it; a
moment (a log entry, a sync, an appointment) is an instant, and it becomes a date and a time of
day only on the wall clock of a named time zone. This package keeps the two apart and holds the
two bridges between them, so no program converts with the machine's time zone by accident.

- **Calendar arithmetic that no clock change can bend**: `addDays`, `daysBetween`,
  `getIsoWeekday` and `getDaysInMonth` work on calendar dates, so a day is never 23 or 25 hours.
- **Any IANA time zone, through `Intl` alone**: `zonedTimeToInstant` (the moment a wall clock
  shows a date and a time) and its inverse `instantToZonedTime`; a skipped time moves forward by
  the gap, a repeated one is its first reading. No zone table ships with the package.
- **Exact to the second**, local mean time included (Istanbul's +01:55:52 until 1880). Before
  release it was checked against a brute-force search on every transition of 13 zones from 1850
  to 2040.
- **The proleptic Gregorian calendar, years 0001 to 9999**, the calendar of `Date`.
- **Turkish names**: `DAY_NAMES` (Monday first), `MONTH_NAMES`, and `formatDateTime`'s
  `dd.MM.yyyy HH:mm` or, with `style: "long"`, "15 Aralık 2026, 14:05"; `formatRelativeTime`
  ("az önce", "5 dakika önce", "dün", "3 gün önce") and `formatShortDate` ("6 Kas",
  "6 Kas 2025"), written by the package itself, without `Intl.RelativeTimeFormat`.
- **Zero dependencies**, no module-level work; runs in Node, Electron, a browser, a worker or
  React Native (Hermes); see [Environments](#environments).
- **320 tests, 100 % coverage** of statements, branches, functions and lines.
- **Size**: 6.80 kB gzip as shipped (unminified ESM, with comments).

## Table of contents

- [Requirements](#requirements)
- [Environments](#environments)
- [Installation](#installation)
- [Quick start](#quick-start)
- [When to use it](#when-to-use-it)
- [Calendar dates and instants](#calendar-dates-and-instants)
- [API reference](#api-reference)
- [Guides](#guides)
- [Errors](#errors)
- [Bundle size](#bundle-size)
- [TypeScript](#typescript)
- [FAQ](#faq)
- [Known limitations](#known-limitations)
- [Migrating from @handijit/tr](#migrating-from-handijittr)
- [Contributing](#contributing)
- [Releasing](#releasing)
- [License](#license)

## Requirements

- Node.js 24 or later, Electron's main process, a renderer, a browser or a worker.
- `Intl.DateTimeFormat` with the IANA time zone database, which every current browser and every
  official Node.js build (full ICU) has. The answers are as current as the runtime's zone data.

## Environments

| Environment                                  | Supported   | Notes                                                                                                                                                            |
| -------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js 24+ (full ICU)                       | yes         |                                                                                                                                                                  |
| Electron (main, renderer), browsers, workers | yes         |                                                                                                                                                                  |
| React Native (Hermes), iOS and Android       | yes (1.0.1) | `Intl.DateTimeFormat` with `timeZone` comes from the device; see below. `formatDateTime`'s long style (1.1.0) writes the month name itself, with no locale data. |

The package uses one piece of `Intl`: `Intl.DateTimeFormat` with a `timeZone`, read through
`formatToParts`. It uses no `Intl.PluralRules`, `RelativeTimeFormat`, `ListFormat` or `Segmenter`
(which Hermes lacks), no DOM and nothing of Node; `formatDateTime` and the names build their text
themselves, so no output depends on the platform's locale data.

On React Native, Hermes answers `Intl.DateTimeFormat` with the platform's own implementation (iOS
Foundation, Android ICU), and the IANA zone data is the device's:

- **The zone data is as current as the device's OS.** A zone whose rules changed after the
  device's last OS update gives the old offset, as an outdated browser would.
- **The answer's shape may differ by platform**; the package reads it either way. It asks for a
  24-hour clock (`hourCycle: "h23"`), but also reads a 12-hour answer with a day period and
  midnight written as 24. An answer it cannot read (a missing field, foreign digits) throws an
  `Error` instead of returning a wrong time.
- **Check on a device.** As for any `Intl`-backed helper in an RN app, run the functions the app
  uses on iOS and Android once (the release smoke test), with `Europe/Istanbul` and any other
  zone the app names.
- A business date (`"yyyy-MM-dd"`) and the calendar arithmetic (`addDays`, `daysBetween`,
  `getIsoWeekday`, `getDaysInMonth`, `isTimeOfDay`) use no `Intl` at all.

A test (`__tests__/react-native.test.ts`) walks the entry's imports and fails on any other `Intl`
member, a DOM global or Node, and runs the time zone functions against a 12-hour answer, a
midnight written as 24 and unreadable answers.

## Installation

```sh
npm install @handijitcom/date
# or
yarn add @handijitcom/date
# or
pnpm add @handijitcom/date
```

## Quick start

```ts
import {
  addDays,
  DAY_NAMES,
  formatDateTime,
  getIsoWeekday,
  instantToZonedTime,
  zonedTimeToInstant,
} from "@handijitcom/date";

const due = addDays("2026-11-10", 30); // "2026-12-10"
DAY_NAMES[getIsoWeekday(due) - 1]; // "Perşembe"

// 09:00 on that day in Istanbul, as an instant to store or schedule.
const at = zonedTimeToInstant(due, "09:00"); // 1796882400000
formatDateTime(at); // "10.12.2026 09:00"
formatDateTime(at, { timeZone: "Europe/Berlin" }); // "10.12.2026 07:00"

// The company's day of a stored instant.
instantToZonedTime(Date.UTC(2026, 11, 10, 21, 30)).date; // "2026-12-11"
```

## When to use it

Use it for business dates and for the moments a program schedules or shows: due dates, opening
hours, a daily job at 09:00 in the company's zone, the day a sale belongs to, a calendar view.

Do not use it to parse or print arbitrary date formats, for durations ("3 h 20 min"), or for
calendars other than the Gregorian. The Turkish `dd.MM.yyyy` date alone (`formatDateTr`,
`parseDateTr`) lives in [`@handijitcom/tr`](https://github.com/handijit/tr).

## Calendar dates and instants

| Value         | Written as                      | Time zone | Functions                                               |
| ------------- | ------------------------------- | --------- | ------------------------------------------------------- |
| Calendar date | `"2026-11-10"`                  | none      | `addDays`, `daysBetween`, `getIsoWeekday`               |
| Time of day   | `"09:30"` (or `"09:30:15"`)     | none      | `isTimeOfDay`, `zonedTimeToInstant`                     |
| Instant       | a `Date` or a timestamp in ms   | needed    | `instantToZonedTime`, `formatDateTime`, `getIsoWeekday` |
| Instant + now | two instants                    | needed    | `formatRelativeTime`, `formatShortDate`                 |
| Bridge        | date + time ⇄ instant in a zone | named     | `zonedTimeToInstant`, `instantToZonedTime`              |

- Every zone-reading function takes `{ timeZone }`, an IANA name; the default is
  `"Europe/Istanbul"`. The machine's own time zone is never used.
- A calendar date must be a real day written `yyyy-MM-dd` with ASCII digits: `"2026-02-30"`,
  `"2026-1-5"`, `"2026-01-05T00:00"` and padded text are refused.
- A `Date` from another realm (an iframe, `vm`, an Electron context) is read like a local one; an
  object that only looks like a `Date` is refused.
- A timestamp with a fraction of a millisecond is cut toward zero, as `new Date(value)` does.

## API reference

### Types

```ts
type TimeZoneOptions = {
  /** IANA time zone the instant is read in. Defaults to "Europe/Istanbul". */
  timeZone?: string;
};

type FormatDateTimeOptions = TimeZoneOptions & {
  /** "short": "15.12.2026 14:05" (the default); "long": "15 Aralık 2026, 14:05". (1.1.0) */
  style?: "short" | "long";
  /** Whether the long form has a comma before the time. Defaults to `true`. (1.3.0) */
  comma?: boolean;
};

type RelativeToNowOptions = TimeZoneOptions & {
  /** The moment the instant is compared with: a `Date` or a timestamp in ms. Defaults to `Date.now()`. (1.2.0) */
  now?: Date | number;
};

type FormatRelativeTimeOptions = RelativeToNowOptions & {
  /** The most calendar days written as "N gün önce/sonra". Defaults to 6. (1.3.0) */
  maxDays?: number;
};

type ZonedTime = {
  readonly date: string; // "yyyy-MM-dd"
  readonly time: string; // "HH:mm:ss"
  readonly millisecond: number; // 0 to 999
  readonly offsetSeconds: number; // how far the clock is ahead of UTC (Istanbul: 10800)
  readonly offset: string; // "+03:00", "-05:00", "+01:55:52"
};
```

### `addDays`

```ts
addDays(date: string, days: number): string
```

| Parameter | Type     | Default  | Description                                   |
| --------- | -------- | -------- | --------------------------------------------- |
| `date`    | `string` | required | A calendar date as `"yyyy-MM-dd"`.            |
| `days`    | `number` | required | Whole days to move it by; negative goes back. |

**Returns** the calendar date `days` later, as `"yyyy-MM-dd"`.

```ts
addDays("2026-11-10", 30); // "2026-12-10"
addDays("2026-12-31", 1); // "2027-01-01"
addDays("2028-03-01", -1); // "2028-02-29"
addDays("2026-03-28", 1); // "2026-03-29", the day Europe goes to summer time
addDays("2026-02-30", 1); // throws RangeError: addDays: expected a real calendar date like "2026-11-10", received "2026-02-30"
addDays("2026-11-10", 1.5); // throws RangeError: addDays: expected days to be a whole number, received 1.5
```

- An instant throws a `TypeError`: which day it is depends on a time zone, so read its day first
  (`instantToZonedTime(instant, { timeZone }).date`).
- A result outside the years 0001 to 9999 throws a `RangeError`.

### `daysBetween`

```ts
daysBetween(from: string, to: string): number
```

**Returns** the days from `from` to `to`: positive when `to` is later, negative when it is
earlier, `0` (never `-0`) for the same day. `daysBetween(a, addDays(a, n))` is `n` for every date
and every `n`.

```ts
daysBetween("2026-11-10", "2026-12-10"); // 30
daysBetween("2026-11-10", "2026-11-03"); // -7
daysBetween("2028-01-01", "2029-01-01"); // 366
```

### `getIsoWeekday`

```ts
getIsoWeekday(date: Date | number | string, options?: TimeZoneOptions): number
```

| Parameter          | Type                       | Default             | Description                                                 |
| ------------------ | -------------------------- | ------------------- | ----------------------------------------------------------- |
| `date`             | `Date \| number \| string` | required            | An instant, or a calendar date as `"yyyy-MM-dd"`.           |
| `options.timeZone` | `string`                   | `"Europe/Istanbul"` | IANA time zone an instant is read in. Ignored for a string. |

**Returns** the day of the week as ISO 8601 numbers it: `1` for Monday to `7` for Sunday, the
order of `DAY_NAMES`.

```ts
getIsoWeekday("2026-11-09"); // 1
getIsoWeekday("2026-11-15"); // 7
DAY_NAMES[getIsoWeekday("2026-11-10") - 1]; // "Salı"
getIsoWeekday(Date.UTC(2026, 10, 15, 22, 30)); // 1: Monday 01:30 in Istanbul
getIsoWeekday(Date.UTC(2026, 10, 15, 22, 30), { timeZone: "UTC" }); // 7
```

### `getDaysInMonth`

```ts
getDaysInMonth(year: number, month: number): number
```

**Returns** how many days a month has, 28 to 31: February has 29 in a leap year (every fourth
year, apart from centuries not divisible by 400).

```ts
getDaysInMonth(2026, 2); // 28
getDaysInMonth(2028, 2); // 29
getDaysInMonth(2100, 2); // 28
getDaysInMonth(2026, 4); // 30
getDaysInMonth(2026, 13); // throws RangeError: getDaysInMonth: expected a month from 1 to 12, received 13
```

- The year is a whole number from 1 to 9999 and the month from 1 to 12; anything else is a
  `RangeError`, a value that is not a number a `TypeError`.

### `isTimeOfDay`

```ts
isTimeOfDay(value: unknown): boolean
```

**Returns** `true` for a time of day written `HH:mm` on the 24-hour clock, from `"00:00"` to
`"23:59"`: what an `<input type="time">` holds.

```ts
isTimeOfDay("09:30"); // true
isTimeOfDay("24:00"); // false
isTimeOfDay("9:30"); // false
isTimeOfDay("09:30:00"); // false
isTimeOfDay(930); // false
```

### `zonedTimeToInstant`

```ts
zonedTimeToInstant(date: string, time: string, options?: TimeZoneOptions): number
```

| Parameter          | Type     | Default             | Description                                 |
| ------------------ | -------- | ------------------- | ------------------------------------------- |
| `date`             | `string` | required            | A calendar date as `"yyyy-MM-dd"`.          |
| `time`             | `string` | required            | A time of day as `"HH:mm"` or `"HH:mm:ss"`. |
| `options.timeZone` | `string` | `"Europe/Istanbul"` | IANA time zone whose wall clock is read.    |

**Returns** the instant, as a timestamp in milliseconds, at which the wall clock of the time zone
shows that date and time: when "09:00 on 12 November in Istanbul" happens.

```ts
zonedTimeToInstant("2026-11-12", "09:00"); // 1794463200000
zonedTimeToInstant("2026-11-12", "09:00", { timeZone: "UTC" }); // 1794474000000
zonedTimeToInstant("2026-11-12", "09:00:42"); // 1794463242000
formatDateTime(zonedTimeToInstant("2026-11-12", "14:30")); // "12.11.2026 14:30"
zonedTimeToInstant("2026-11-12", "24:00"); // throws RangeError: zonedTimeToInstant: expected a time of day like "09:30", received "24:00"
```

- **A time the clocks skip moves forward by the gap.** Berlin goes from 02:00 to 03:00 on
  29 March 2026, so `"02:30"` is the instant the clock shows 03:30.
- **A time that happens twice is its first reading.** Berlin goes from 03:00 back to 02:00 on
  25 October 2026, so `"02:30"` is the earlier 02:30, in summer time (`+02:00`).
- Türkiye has kept `+03:00` all year since September 2016; the rules matter for the zones that
  change, and for Istanbul's dates before 2016.

```ts
const berlin = { timeZone: "Europe/Berlin" };
formatDateTime(zonedTimeToInstant("2026-03-29", "02:30", berlin), berlin); // "29.03.2026 03:30"
instantToZonedTime(zonedTimeToInstant("2026-10-25", "02:30", berlin), berlin)
  .offset; // "+02:00"
```

### `instantToZonedTime`

```ts
instantToZonedTime(date: Date | number, options?: TimeZoneOptions): ZonedTime
```

| Parameter          | Type             | Default             | Description                                          |
| ------------------ | ---------------- | ------------------- | ---------------------------------------------------- |
| `date`             | `Date \| number` | required            | An instant: a `Date` or a timestamp in milliseconds. |
| `options.timeZone` | `string`         | `"Europe/Istanbul"` | IANA time zone whose wall clock is read.             |

**Returns** what the wall clock of the time zone shows at that instant. It is the inverse of
`zonedTimeToInstant`, and the one way to get the company's day of a stored instant.

```ts
instantToZonedTime(1794463242125); // { date: "2026-11-12", time: "09:00:42", millisecond: 125, offsetSeconds: 10800, offset: "+03:00" }
instantToZonedTime(new Date("2026-11-12T21:00:00Z")).date; // "2026-11-13"
instantToZonedTime(new Date("2026-11-12T21:00:00Z"), { timeZone: "UTC" }).date; // "2026-11-12"
instantToZonedTime(new Date("2026-07-01T09:00:00Z"), {
  timeZone: "Europe/Berlin",
}).offset; // "+02:00"
instantToZonedTime(new Date("2026-11-12T09:00:00Z"), {
  timeZone: "America/New_York",
}).offset; // "-05:00"
```

- Both readings of an hour the clocks go back keep their own offset, so `date`, `time` and
  `offset` together name the instant exactly.
- An offset that is not a whole number of minutes (local mean time, before standard time) is
  written with seconds: `"+01:55:52"`.

### `addMonths` and `addYears`

```ts
addMonths(date: string, months: number): string
addYears(date: string, years: number): string
```

**Returns** (1.3.0) the calendar date moved by whole months or years, back when the count is
negative. A day the target month does not have is clamped to its last day, so a monthly or yearly
period never skips a month. Each call counts from the date it is given: chain from the start, not
from the previous result, to keep the 31st. A count that is not a whole number is a `RangeError`,
a result outside 0001 to 9999 too.

```ts
addMonths("2026-01-31", 1); // "2026-02-28"
addMonths("2028-01-31", 1); // "2028-02-29"
addMonths("2026-01-15", -1); // "2025-12-15"
addYears("2028-02-29", 1); // "2029-02-28"
```

### `startOfMonth` and `endOfMonth`

```ts
startOfMonth(date: string): string
endOfMonth(date: string): string
```

**Returns** (1.3.0) the first and the last day of the calendar date's month.

```ts
startOfMonth("2026-11-18"); // "2026-11-01"
endOfMonth("2028-02-10"); // "2028-02-29"
```

### `today`

```ts
today(options?: RelativeToNowOptions): string
```

**Returns** (1.3.0) today's calendar date, "yyyy-MM-dd", on the wall clock of `timeZone`: the
company's day by default, whatever the zone of the server or the device. The shortcut of
`instantToZonedTime(now).date`.

```ts
today({ now: new Date("2026-12-10T21:00:00Z") }); // "2026-12-11": already the 11th in Istanbul
```

### `formatDueIn`

```ts
formatDueIn(date: string, options?: RelativeToNowOptions): string
```

**Returns** (1.3.0) how far a calendar date (a due or a renewal date) is from `today(options)`, in
Turkish: `"bugün"`, `"yarın"`, `"dün"`, `"3 gün sonra"`, `"5 gün geçti"`. Every distance is in
days, however far.

```ts
const now = new Date("2026-12-18T09:00:00Z");
formatDueIn("2026-12-21", { now }); // "3 gün sonra"
formatDueIn("2026-12-13", { now }); // "5 gün geçti"
```

### `formatDateTime`

```ts
formatDateTime(date: Date | number, options?: FormatDateTimeOptions): string
```

**Returns** the instant on the 24-hour clock of the time zone, in one of two styles (Han Dijit's
TASARIM date rules):

| `style`             | Written as           | Example                   | Use                                  |
| ------------------- | -------------------- | ------------------------- | ------------------------------------ |
| `"short"` (default) | `dd.MM.yyyy HH:mm`   | `"15.12.2026 14:05"`      | tables, lists, forms, exports        |
| `"long"` (1.1.0)    | `d MMMM yyyy, HH:mm` | `"15 Aralık 2026, 14:05"` | a detail screen, a message, an email |

The long form writes the day without a leading zero and the month from `MONTH_NAMES`. Midnight is
`00:00`, never `24:00`; seconds are cut off, not rounded. `comma: false` (1.3.0) drops the long
form's comma, "15 Aralık 2026 14:05"; the short form has none. A `style` other than `"short"` or
`"long"` is a `RangeError`, a `comma` that is not a boolean a `TypeError`.

```ts
formatDateTime(new Date("2026-11-10T11:30:00Z")); // "10.11.2026 14:30"
formatDateTime(new Date("2026-11-10T11:30:00Z"), { timeZone: "Europe/Berlin" }); // "10.11.2026 12:30"
formatDateTime(new Date("2026-11-10T21:30:00Z")); // "11.11.2026 00:30"
formatDateTime(0); // "01.01.1970 02:00"
formatDateTime(new Date("2026-12-15T11:05:00Z"), { style: "long" }); // "15 Aralık 2026, 14:05"
formatDateTime(new Date("2026-12-15T11:05:00Z"), {
  style: "long",
  comma: false,
}); // "15 Aralık 2026 14:05"
formatDateTime("2026-11-10"); // throws TypeError: formatDateTime: expected a Date or a timestamp in milliseconds, received string
```

### `formatRelativeTime`

```ts
formatRelativeTime(date: Date | number, options?: FormatRelativeTimeOptions): string
```

**Returns** (1.2.0) how far the instant is from `now`, in Turkish:

| Distance from `now`                                     | Past              | Future             |
| ------------------------------------------------------- | ----------------- | ------------------ |
| under a minute, either way                              | `"az önce"`       | `"az önce"`        |
| 1 to 59 minutes                                         | `"5 dakika önce"` | `"5 dakika sonra"` |
| 1 to 23 hours                                           | `"3 saat önce"`   | `"3 saat sonra"`   |
| 24 hours or more, the next or previous date in the zone | `"dün"`           | `"yarın"`          |
| 2 to `maxDays` (6) dates away                           | `"3 gün önce"`    | `"3 gün sonra"`    |
| more than `maxDays` dates away                          | `"6 Kas"`         | `"22 Ara"`         |

Minutes and hours are elapsed time, cut down (59 min 59 s is "59 dakika"); under a day it never
says "dün", so 23:30 yesterday at 14:05 is "14 saat önce". From 24 hours on it counts calendar
dates in `timeZone`, and past `maxDays` (a whole number from 1, 6 by default; 1.3.0) it is
`formatShortDate`'s text: `maxDays: 30` keeps "30 gün önce" relative. A moment less than a
minute ahead is "az önce" too, so a server clock a few seconds ahead of the device's does not make
a message just sent read as future. Pass `now` in tests and on the server; on a screen that stays
open, call it again to refresh the text.

```ts
const now = new Date("2026-12-15T11:05:00Z"); // 14:05 in Istanbul
formatRelativeTime(new Date("2026-12-15T11:04:30Z"), { now }); // "az önce"
formatRelativeTime(new Date("2026-12-15T11:00:00Z"), { now }); // "5 dakika önce"
formatRelativeTime(new Date("2026-12-15T08:05:00Z"), { now }); // "3 saat önce"
formatRelativeTime(new Date("2026-12-14T08:00:00Z"), { now }); // "dün"
formatRelativeTime(new Date("2026-12-12T08:00:00Z"), { now }); // "3 gün önce"
formatRelativeTime(new Date("2026-11-06T08:00:00Z"), { now }); // "6 Kas"
formatRelativeTime(new Date("2026-12-15T11:10:00Z"), { now }); // "5 dakika sonra"
formatRelativeTime(new Date("2026-11-15T08:00:00Z"), { now, maxDays: 30 }); // "30 gün önce"
```

### `formatShortDate`

```ts
formatShortDate(date: Date | number, options?: RelativeToNowOptions): string
```

**Returns** (1.2.0) the instant's date in `timeZone` with the three-letter Turkish month (Oca, Şub,
Mar, Nis, May, Haz, Tem, Ağu, Eyl, Eki, Kas, Ara): `"6 Kas"`, with the year when it is not the year
`now` has in that zone: `"6 Kas 2025"`. The day has no leading zero.

```ts
const now = new Date("2026-12-15T11:05:00Z");
formatShortDate(new Date("2026-11-06T08:00:00Z"), { now }); // "6 Kas"
formatShortDate(new Date("2025-11-06T08:00:00Z"), { now }); // "6 Kas 2025"
formatShortDate(new Date("2026-12-31T21:30:00Z"), { now }); // "1 Oca 2027": already 2027 in Istanbul
```

### `DAY_NAMES` and `MONTH_NAMES`

```ts
DAY_NAMES: readonly string[]; // ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]
MONTH_NAMES: readonly string[]; // ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
```

Both lists are frozen. `DAY_NAMES` starts on **Monday**, as a Turkish calendar does: index it
with `getIsoWeekday(date) - 1`, not with `Date.prototype.getDay` (which counts from Sunday).
`MONTH_NAMES` is indexed by the month number minus one.

## Guides

### A daily job at 09:00 in the company's zone

Walk calendar days and turn each into an instant; never add 24 hours to an instant, or the job
drifts by an hour twice a year in a zone with summer time.

```ts
const nextRun = (after: number, time: string, timeZone: string): number => {
  let day = instantToZonedTime(after, { timeZone }).date;
  for (;;) {
    const at = zonedTimeToInstant(day, time, { timeZone });
    if (at > after) return at;
    day = addDays(day, 1);
  }
};

const berlin = { timeZone: "Europe/Berlin" };
const first = nextRun(Date.UTC(2026, 2, 28, 12), "09:00", "Europe/Berlin");
formatDateTime(first, berlin); // "29.03.2026 09:00"
first - Date.UTC(2026, 2, 28, 8); // 82800000: 23 hours after the day before's run
```

### Days left until a due date

```ts
const left = daysBetween(today(), "2026-12-31");
formatDueIn("2026-12-31"); // "13 gün sonra" on 18 December
```

`today()` is the company's day, whatever the server's time zone is.

## Errors

| Case                                                                                    | Behaviour                                        |
| --------------------------------------------------------------------------------------- | ------------------------------------------------ |
| A calendar date that is not a string (an instant included); a time that is not a string | `TypeError` naming the function                  |
| A string that is not a real `yyyy-MM-dd` date, or not `HH:mm` / `HH:mm:ss`              | `RangeError` echoing at most 32 characters of it |
| An instant that is not a `Date` or a number; a `timeZone` that is not a string          | `TypeError`                                      |
| An invalid `Date`, `NaN`, an instant outside 0001-01-02 to 9999-12-30 (UTC)             | `RangeError`                                     |
| A time zone `Intl` does not know                                                        | `RangeError`: `unknown time zone "…"`            |
| `days` that is not a safe integer; a year outside 1 to 9999; a month outside 1 to 12    | `RangeError` (`TypeError` for a non-number)      |
| A result outside the supported years                                                    | `RangeError`                                     |
| The platform's `Intl.DateTimeFormat` answers in a shape the package cannot read         | `Error` (1.0.1)                                  |
| A `formatDateTime` `style` other than `"short"` or `"long"`                             | `RangeError` (1.1.0)                             |
| A `now` that is not a valid instant (`formatRelativeTime`, `formatShortDate`)           | as the instant, named `<function> (now)` (1.2.0) |

Every message starts with the function's name, such as
`zonedTimeToInstant: expected a time of day like "09:30", received "24:00"`.

## Bundle size

Measured by `npm run size` on the unminified builds (Node 26):

| File               | Raw      | Gzip    | Brotli  |
| ------------------ | -------- | ------- | ------- |
| `build/index.mjs`  | 24.82 kB | 7.75 kB | 6.73 kB |
| `build/index.cjs`  | 25.23 kB | 7.80 kB | 6.78 kB |
| `build/index.d.ts` | 7.10 kB  | 2.44 kB | 2.12 kB |

The gzip budget is 8 kB (6 kB until 1.2.0 added the relative and short dates, 7 kB until 1.3.0
added the month arithmetic and `formatDueIn`); `npm run verify`
fails past it. The package declares `"sideEffects": false`, so a bundler drops what a program does
not import. The only state is a cache of at most eight `Intl.DateTimeFormat` objects, one per time zone in use, built on first use.

| Use        | Entry                                                             |
| ---------- | ----------------------------------------------------------------- |
| ES module  | `import { addDays } from "@handijitcom/date"` → `build/index.mjs` |
| CommonJS   | `require("@handijitcom/date")` → `build/index.cjs`                |
| TypeScript | `build/index.d.mts` (ES module) and `build/index.d.ts` (CommonJS) |

## TypeScript

The types ship with the package, one bundled declaration for bundler, Node CommonJS and Node ES
module resolution. `TimeZoneOptions`, `FormatDateTimeOptions` (1.1.0), `RelativeToNowOptions` (1.2.0) and
`ZonedTime` are exported as types. Calendar dates and
times of day are plain `string`s: the functions check them at run time.

## FAQ

**Why are calendar dates strings and not `Date` objects?** A `Date` is an instant. "10 November"
becomes a `Date` only in some time zone, and read back in another it can be the 9th. A
`yyyy-MM-dd` string is the same day everywhere and sorts as text.

**Why `Intl` and not a time zone library?** The runtime already carries the IANA database and
keeps it current; shipping a copy would add hundreds of kilobytes and go stale. `Intl` is asked
one question only, what the wall clock shows at an instant, and everything else is computed.

**Why is Istanbul the default zone?** The programs are Türkiye's. Pass `{ timeZone }` for any
other zone; the machine's zone is never a default.

## Known limitations

- The years are 0001 to 9999 of the proleptic Gregorian calendar. An instant must lie between
  0001-01-02T00:00Z and 9999-12-30T23:59:59.999Z, one day inside the years, so its date is in
  range in every zone. `zonedTimeToInstant` therefore refuses a wall time whose instant, or the
  instant of its other possible offset, falls outside that span: every time on 0001-01-01 and
  9999-12-31, and the first or last hours of the range in far zones.
- `zonedTimeToInstant` assumes a zone changes its offset at most once within any two days; a
  zone that changed twice that close would get a wrong instant. No such pair turned up in the
  transitions it was checked on.

## Migrating from @handijit/tr

`@handijit/tr` 1.3.2 held these functions next to its Turkish text, money and identity helpers.
They move here with the same names, signatures and results, apart from the two fixes below.
Change the import:

| `@handijit/tr` 1.3.2                                                                          | `@handijitcom/date` 1.0.0                                                                           |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `import { addDays, … } from "@handijit/tr"`                                                   | `import { addDays, … } from "@handijitcom/date"` (all ten names and both types)                     |
| `zonedTimeToInstant` with a local mean time offset (Istanbul until 1910, Monrovia until 1972) | Exact to the second; 1.3.2 missed by the offset's seconds (`"1850-01-01", "12:00"` showed 12:00:52) |
| `instantToZonedTime(1.5)` → `millisecond: 1.5`, `offset: "+01:59:59.9994999999999"`           | The timestamp is cut to `1`, as `new Date(1.5)` does: `millisecond: 1`, `offset: "+02:00"`          |
| `getDayName(date, options)`                                                                   | `DAY_NAMES[getIsoWeekday(date, options) - 1]`                                                       |
| `getMonthName(date, options)`                                                                 | `MONTH_NAMES[Number(instantToZonedTime(date, options).date.slice(5, 7)) - 1]` (an instant)          |
| `formatDate(instant)`                                                                         | `formatDateTr(instant)` from `@handijitcom/tr` (Türkiye's fixed `+03:00`, no `timeZone`)            |
| `parseDate("10.11.2026")` → `"2026-11-10"`                                                    | `parseDateTr` from `@handijitcom/tr`, which returns a `Date` at the start of that day in Türkiye    |

A comparison of the 1.3.2 build with this one on 390,163 random and edge inputs (every zone
`Intl` knows, invalid values, the ends of the range, minute by minute across the transitions of 13
zones from 1850 to 2040) found no other difference, value for value and error for error.

## Contributing

```sh
npm install
npm run verify       # lint + Prettier, typecheck, tests with coverage, build, build checks, size, publint + attw, tarball smoke test
npm run test:smoke   # the smoke test alone: installs the packed tarball in a temporary project
```

The ESLint, Prettier, TypeScript and Vitest settings come from
[`@handijitcom/config`](https://github.com/handijit/config)'s library presets; `eslint.config.mjs`
keeps `lib/` free of Node, DOM and React. CI runs the gate on Node 24 (the engines floor) and 26
(the Active LTS).

The 320 tests run in Node; coverage must stay at 100 %. Each module has its own test file,
`index.test.ts` pins the exports, `types.test.ts` the type surface, `regression.test.ts` the fixed
bugs and `readme.test.ts` the examples of this README. `scripts/verify-build.mjs` checks that the
build imports nothing, that ES module and CommonJS export the same names, and that every path
`package.json` promises exists.

## Releasing

1. Add the version's section to `CHANGELOG.md`.
2. Bump `version` in `package.json`.
3. Push to `master`. The publish workflow runs every gate and the tarball smoke test, publishes
   with provenance using the repository's npm token (`NPM_ACCESS_TOKEN`), tags `v<version>` and
   creates the GitHub Release from the changelog section. A push without a version bump publishes
   nothing.

## License

[MIT](./LICENSE)
