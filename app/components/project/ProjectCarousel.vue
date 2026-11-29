<script setup lang="ts">
/**
 * One row of project cards.
 * - The cards fit side by side: a static, centred row (this is also what the server renders).
 * - They do not fit: a slow, endless auto-scroll. The row is a native horizontally scrollable
 *   element (touch, wheel and mouse drag work), advanced by script, with one aria-hidden/inert
 *   copy of the cards appended for the loop. It pauses on hover, focus and interaction.
 * - `prefers-reduced-motion: reduce`: never moves, never cloned, a plain scrollable row.
 * The decision is measured on the client after mount (card width, gap and container width).
 */
const props = withDefaults(defineProps<{
  projects: readonly Project[]
  mode?: 'software' | 'downloads' | 'docs' | 'javadocs'
  /** Auto-scroll speed in px per second. */
  speed?: number
}>(), {
  mode: 'software',
  speed: 30
})

const viewport = useTemplateRef<HTMLElement>('viewport')
const track = useTemplateRef<HTMLElement>('track')

const overflowing = ref(false)
const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
const looping = computed(() => overflowing.value && !reducedMotion.value)

function measure() {
  const el = viewport.value
  const firstCard = track.value?.querySelector<HTMLElement>('li')
  if (!el || !firstCard) {
    overflowing.value = false
    return
  }
  const gap = Number.parseFloat(getComputedStyle(track.value!).columnGap) || 0
  overflowing.value = !carouselFits(props.projects.length, firstCard.offsetWidth, gap, el.clientWidth)
}

onMounted(measure)
useResizeObserver(viewport, measure)
watch(() => props.projects.length, () => nextTick(measure))

// --- auto-scroll -------------------------------------------------------------------------------
const hovered = ref(false)
const focused = ref(false)
const touching = ref(false)
const dragging = ref(false)
const paused = computed(() => hovered.value || focused.value || touching.value || dragging.value)

let position = 0
let lastSet = 0
let last = 0
let frame = 0
let resumeTimer: ReturnType<typeof setTimeout> | undefined

function loopWidth() {
  const items = track.value?.querySelectorAll<HTMLElement>('li')
  const first = items?.[0]
  const clone = items?.[props.projects.length]
  return first && clone ? clone.offsetLeft - first.offsetLeft : 0
}

function tick(now: number) {
  frame = requestAnimationFrame(tick)
  const el = viewport.value
  const dt = Math.min(now - last, 64) / 1000
  last = now
  if (!el || paused.value) return
  // The browser rounds scrollLeft; keep the fractional position ourselves unless the user moved the row.
  if (Math.abs(el.scrollLeft - lastSet) > 1.5) position = el.scrollLeft
  position += props.speed * dt
  const width = loopWidth()
  if (width > 0 && position >= width) position -= width
  el.scrollLeft = position
  lastSet = el.scrollLeft
}

function start() {
  stop()
  const el = viewport.value
  if (!el) return
  position = el.scrollLeft
  lastSet = el.scrollLeft
  last = performance.now()
  frame = requestAnimationFrame(tick)
}

function stop() {
  cancelAnimationFrame(frame)
  frame = 0
}

watch(looping, (on) => {
  if (on) {
    nextTick(start)
  } else {
    stop()
    if (viewport.value) viewport.value.scrollLeft = 0
  }
})

onBeforeUnmount(() => {
  stop()
  clearTimeout(resumeTimer)
})

// Keep a user scroll (touch momentum, wheel, drag) inside the looped range.
function onScroll() {
  const el = viewport.value
  if (!looping.value || !el) return
  const width = loopWidth()
  if (width > 0 && el.scrollLeft >= width) {
    el.scrollLeft -= width
    position = el.scrollLeft
    lastSet = el.scrollLeft
  }
}

function holdTouch() {
  touching.value = true
  clearTimeout(resumeTimer)
}

function releaseTouch() {
  clearTimeout(resumeTimer)
  resumeTimer = setTimeout(() => {
    touching.value = false
  }, 1500)
}

// Mouse drag-to-scroll (touch and wheel scroll natively).
let dragStartX = 0
let dragStartScroll = 0
let dragMoved = false

function onPointerDown(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || event.button !== 0 || !looping.value) return
  dragging.value = true
  dragMoved = false
  dragStartX = event.clientX
  dragStartScroll = viewport.value?.scrollLeft ?? 0
}

function onPointerMove(event: PointerEvent) {
  if (!dragging.value || !viewport.value) return
  const delta = event.clientX - dragStartX
  if (Math.abs(delta) > 5) dragMoved = true
  if (dragMoved) viewport.value.scrollLeft = dragStartScroll - delta
}

function onPointerUp() {
  dragging.value = false
}

// A drag must not follow the link it ended on.
function onClickCapture(event: MouseEvent) {
  if (dragMoved) {
    event.preventDefault()
    event.stopPropagation()
    dragMoved = false
  }
}

function onFocusOut(event: FocusEvent) {
  if (!viewport.value?.contains(event.relatedTarget as Node | null)) focused.value = false
}
</script>

<template>
  <div
    ref="viewport"
    role="region"
    aria-label="Projects"
    class="min-w-0 max-w-full py-2"
    :class="looping
      ? 'overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden mask-[linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]'
      : overflowing ? 'overflow-x-auto' : 'overflow-x-hidden'"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
    @focusin="focused = true"
    @focusout="onFocusOut"
    @touchstart.passive="holdTouch"
    @touchend.passive="releaseTouch"
    @touchcancel.passive="releaseTouch"
    @wheel.passive="holdTouch(); releaseTouch()"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @pointerleave="onPointerUp"
    @scroll.passive="onScroll"
    @click.capture="onClickCapture"
  >
    <ul
      ref="track"
      class="flex w-max min-w-full items-stretch gap-6 justify-center-safe"
      :class="{ 'select-none': looping }"
    >
      <li
        v-for="project in projects"
        :key="project.key"
        class="w-76 max-w-full shrink-0"
      >
        <ProjectCard
          :project="project"
          :mode="mode"
        />
      </li>
      <template v-if="looping">
        <li
          v-for="project in projects"
          :key="`clone-${project.key}`"
          aria-hidden="true"
          inert
          class="w-76 max-w-full shrink-0"
        >
          <ProjectCard
            :project="project"
            :mode="mode"
          />
        </li>
      </template>
    </ul>
  </div>
</template>
