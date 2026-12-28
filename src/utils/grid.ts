/** Columns that suit the number of items, so one or two never sit alone in a four-column grid. */
export function columnsFor(count: number): string {
  if (count <= 1) return "";
  if (count === 2) return "sm:grid-cols-2";
  if (count === 3 || count === 5 || count === 6 || count === 9) return "sm:grid-cols-2 lg:grid-cols-3";
  return "sm:grid-cols-2 lg:grid-cols-4";
}
