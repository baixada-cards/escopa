import { useLayoutEffect, useRef } from 'react'
import type { Board, Move } from '../../lib/escopa-session'

// Keep the last settled geometry, so a card travels from its actual seat even
// when adding it changes the number of rows on the table.
export function useCardMotion(board: Board | undefined, moving: Move | undefined) {
  const root = useRef<HTMLElement>(null)
  const positions = useRef(new Map<string, DOMRect>())
  useLayoutEffect(() => {
    const table = root.current
    if (!table || !board) return
    const previous = positions.current
    const elements = Array.from(table.querySelectorAll<HTMLElement>('[data-position]'))
    const current = new Map(elements.map(el => [el.dataset.position!, el.getBoundingClientRect()]))
    positions.current = current
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const el of elements) {
        const key = el.dataset.position!
        const played = moving?.card.id === key
        const origin = played && moving.player ? 'back-' + (board.hands[1].length - 1) : key
        const from = previous.get(origin)
        const to = current.get(key)!
        if (!from || !to.width) continue
        const x = from.x - to.x + (from.width - to.width) / 2
        const y = from.y - to.y + (from.height - to.height) / 2
        if (Math.abs(x) < 1 && Math.abs(y) < 1) continue
        el.animate([
          { translate: `${x}px ${y}px`, scale: String(from.width / to.width) },
          { translate: '0 0', scale: '1' },
        ], { duration: played ? 300 : 220, easing: 'cubic-bezier(.2,.7,.25,1)' })
      }
    }
    const reset = () => positions.current.clear()
    window.addEventListener('resize', reset)
    return () => window.removeEventListener('resize', reset)
  }, [board, moving])
  return root
}
