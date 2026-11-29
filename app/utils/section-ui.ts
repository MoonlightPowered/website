/** Shared `UPageSection` `ui` overrides used by the marketing pages. */
export const sectionUi = {
  container: 'max-w-5xl',
  headline: 'font-mono font-medium text-xs text-primary uppercase tracking-[0.12em] text-center',
  title: 'max-w-lg mx-auto',
  description: 'max-w-md mx-auto text-dimmed'
}

export function sectionUiWith(overrides: Partial<Record<keyof typeof sectionUi | 'root', string>> = {}) {
  return { ...sectionUi, ...overrides }
}
