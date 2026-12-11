# Changelog

All notable changes to this package are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the package follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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

[Unreleased]: https://github.com/handijit/date/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/handijit/date/releases/tag/v1.0.0
