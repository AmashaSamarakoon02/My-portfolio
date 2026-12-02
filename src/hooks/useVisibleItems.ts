/** Only the items marked `"visible": true` in portfolio.json. */
export function useVisibleItems<T extends { visible: boolean }>(items: T[]): T[] {
  return items.filter((i) => i.visible);
}
