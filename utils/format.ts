/**
 * Numbers and counts in the demo's own text, which is English
 */
const numberFormat = new Intl.NumberFormat("en");

/** `1234` → `"1,234"` */
export const formatNumber = (value: number) => numberFormat.format(value);

/** `(1, 10)` → `"1–10"`, and `(11, 11)` → `"11"` */
export const formatNumberRange = (start: number, end: number) =>
  start === end ? formatNumber(start) : numberFormat.formatRange(start, end);

/** A count with the word that matches it: `"1 verse"`, `"1,234 verses"` */
export const formatCount = (count: number, one: string, other: string) =>
  `${formatNumber(count)} ${count === 1 ? one : other}`;
