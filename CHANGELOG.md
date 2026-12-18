# Changelog

All notable changes to this package are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the package follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.0] - 2026-12-18

### Added

- `addMonths` and `addYears`: move a calendar date by whole months or years, clamping a day the
  target month does not have to its last day ("2026-01-31" + 1 month is "2026-02-28").
- `startOfMonth` and `endOfMonth`: the first and the last day of a calendar date's month.
- `today`: today's calendar date on the wall clock of the zone, the company's day by default.
- `formatDueIn`: how far a calendar date is from today in Turkish: "bugün", "yarın", "dün",
  "3 gün sonra", "5 gün geçti".
- `formatDateTime` `comma: false`: the long form without the comma, "15 Aralık 2026 14:05".
- `formatRelativeTime` `maxDays` (6 by default): the most calendar days written relatively, so
  `maxDays: 30` keeps "30 gün önce". `FormatRelativeTimeOptions` type.

### Changed

- The gzip budget of `build/index.mjs` is 8 kB (was 7 kB): the entry is 7.75 kB.

## [1.2.0] - 2026-12-15

### Added

- `formatRelativeTime`: how far an instant is from `now` in Turkish: "az önce" (under a minute,
  either way), "5 dakika önce", "3 saat önce", then by calendar dates in the time zone "dün",
  "3 gün önce" up to six; ahead "5 dakika sonra", "3 saat sonra", "yarın", "3 gün sonra". A week or
  more away it is the short date.
- `formatShortDate`: the date with the three-letter Turkish month, "6 Kas", and the year when it
  is not now's year, "6 Kas 2025".
- `RelativeToNowOptions` type (`TimeZoneOptions` and `now`, a `Date` or a timestamp, defaulting to
  `Date.now()`). Both functions write the Turkish text themselves: no `Intl.RelativeTimeFormat`,
  so they run the same on React Native (Hermes).

### Changed

- The gzip budget of `build/index.mjs` is 7 kB (was 6 kB): the entry is 6.80 kB with the two
  functions.

## [1.1.0] - 2026-12-15

### Added

- `formatDateTime` `style: "long"`: "15 Aralık 2026, 14:05" (the day without a leading zero, the
  Turkish month name, the 24-hour time of the zone). `style: "short"` is the default and the 1.0
  output, "15.12.2026 14:05". The long form builds its text itself: no `Intl` beyond the
  `DateTimeFormat` the zone functions already use, so it runs the same on React Native (Hermes).
- `FormatDateTimeOptions` type (`TimeZoneOptions` and `style`).

## [1.0.1] - 2026-12-15

### Fixed

- The time zone functions read the platform's `Intl.DateTimeFormat` answer whatever clock it is
  written on: a 12-hour answer with a day period (an engine that ignores `hourCycle: "h23"`)
  and midnight written as 24 both give the right wall time. An answer the package cannot read (a
  missing field, foreign digits, an unknown day period) throws an `Error` naming the function
  instead of returning `NaN` fields.

### Added

- README "Environments": React Native (Hermes) on iOS and Android is supported, with its
  caveats (zone data from the device's OS, a device check of the functions an app uses).
- A test that walks the entry's imports and fails on an `Intl` member other than
  `DateTimeFormat`, a DOM global or Node, and runs the functions against the answer shapes above.

## [1.0.0] - 2026-12-12

First release. The date and time zone functions of `@handijit/tr` 1.3.2 move into a package of
their own under the `@handijitcom` scope, with the same names, signatures and results apart from
the fixes below; [the README's migration table](./README.md#migrating-from-handijittr) lists them.
`getDayName` and `getMonthName` stay behind (`DAY_NAMES[getIsoWeekday(date) - 1]` and
`MONTH_NAMES` give the same names), as do `formatDate` and `parseDate` (`@handijitcom/tr` has
`formatDateTr` and `parseDateTr`).

### Added

- `addDays`, `daysBetween`, `getDaysInMonth`, `getIsoWeekday`, `isTimeOfDay`,
  `zonedTimeToInstant`, `instantToZonedTime`, `formatDateTime`, `DAY_NAMES` and `MONTH_NAMES`,
  and the types `TimeZoneOptions` and `ZonedTime`, from `@handijit/tr` 1.3.2.
- The source follows the house layout (one public unit per module, internal helpers apart); the
  development tooling comes from `@handijitcom/config`.

### Fixed

- `zonedTimeToInstant` read a time zone's offset to the minute, so a wall time under an offset
  with seconds (local mean time: Istanbul's until 1910, Monrovia's until 1972) came back off by those
  seconds: `zonedTimeToInstant("1850-01-01", "12:00")` in Istanbul (+01:55:52) was an instant that
  shows 12:00:52, and a time skipped when a zone moved to standard time (Berlin, 1 April 1893)
  landed 28 s past the end of the gap. The offset is now read to the second.
- `instantToZonedTime` passed a fractional timestamp through: `instantToZonedTime(1.5)` gave
  `millisecond: 1.5`, `offsetSeconds: 7199.9995` and `offset: "+01:59:59.9994999999999"` while
  the date and time were those of the whole millisecond. The timestamp is now cut toward zero, as
  `new Date(1.5)` and `Intl` do: `millisecond: 1`, `offset: "+02:00"`.

[Unreleased]: https://github.com/handijit/date/compare/v1.3.0...HEAD
[1.3.0]: https://github.com/handijit/date/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/handijit/date/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/handijit/date/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/handijit/date/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/handijit/date/releases/tag/v1.0.0
