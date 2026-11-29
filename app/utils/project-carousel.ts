/**
 * Whether `count` cards of `cardWidth` separated by `gap` fit side by side in `containerWidth`
 * (all in px). A sub-pixel tolerance keeps an exact fit static. No cards trivially fit.
 */
export function carouselFits(count: number, cardWidth: number, gap: number, containerWidth: number): boolean {
  if (count <= 0) return true
  return count * cardWidth + (count - 1) * gap <= containerWidth + 0.5
}
