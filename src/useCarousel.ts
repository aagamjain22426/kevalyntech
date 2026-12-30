import { useRef, useState, type TouchEvent } from 'react'

export function useCarousel(count: number) {
  const [index, select] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  function move(step: number) {
    select((current) => (current + step + count) % count)
  }
  const swipe = {
    onTouchStart(e: TouchEvent) {
      const t = e.touches[0]
      start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
    },
    onTouchEnd(e: TouchEvent) {
      const point = start.current
      start.current = null
      if (!point || (e.target instanceof Element && e.target.closest('dialog'))) return
      const dx = e.changedTouches[0].clientX - point.x
      const dy = e.changedTouches[0].clientY - point.y
      if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy)) move(dx < 0 ? 1 : -1)
    },
    onTouchCancel() {
      start.current = null
    },
  }
  return { index, select, move, swipe }
}
