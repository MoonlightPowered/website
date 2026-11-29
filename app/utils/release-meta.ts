/** Badge colours and wording for Sandrone build channels and support statuses (from Sandrone UI's catalogue-meta). */

type SemanticColor = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'

export interface ChannelMeta {
  label: string
  color: SemanticColor
  icon: string
  description: string
}

const CHANNEL_META: Record<BuildChannel, ChannelMeta> = {
  ALPHA: { label: 'Alpha', color: 'error', icon: 'i-lucide-flask-conical', description: 'Experimental; expect breakage.' },
  BETA: { label: 'Beta', color: 'warning', icon: 'i-lucide-test-tube', description: 'Feature complete, still being tested.' },
  STABLE: { label: 'Stable', color: 'info', icon: 'i-lucide-circle-check', description: 'Tested and ready for use.' },
  RECOMMENDED: { label: 'Recommended', color: 'success', icon: 'i-lucide-badge-check', description: 'The build we recommend running.' }
}

export function channelMeta(channel: BuildChannel): ChannelMeta {
  return CHANNEL_META[channel]
}

/** Today's calendar date in UTC (`YYYY-MM-DD`), the same on server and client. */
function todayUtc(now: number): string {
  return new Date(now).toISOString().slice(0, 10)
}

/**
 * The note shown under a deprecated or unsupported version (wording from Sandrone UI's downloads page);
 * `null` for a supported version.
 */
export function supportNote(support: Support, now: number = Date.now()): { title: string, description: string, color: SemanticColor } | null {
  if (support.status === 'SUPPORTED') return null
  const date = support.end ? formatDate(support.end) : null
  const ended = support.end ? support.end <= todayUtc(now) : false
  if (support.status === 'DEPRECATED') {
    const state = date
      ? (ended ? `Its support ended on ${date}.` : `It still works but stops receiving updates on ${date}.`)
      : 'It still works but will stop receiving updates.'
    return { title: 'This version is deprecated', description: `${state} Prefer a newer version when you can.`, color: 'warning' }
  }
  return {
    title: 'This version is no longer supported',
    description: `It does not receive updates anymore${date && ended ? ` (since ${date})` : ''}. Prefer a newer version when you can.`,
    color: 'error'
  }
}

/** `java <recommended flags> -jar <file> --nogui`, or `null` without a file. */
export function launchCommand(java: Java | null, fileName: string | undefined): string | null {
  if (!fileName) return null
  return ['java', ...(java?.flags.recommended ?? []), '-jar', fileName, '--nogui'].join(' ')
}
