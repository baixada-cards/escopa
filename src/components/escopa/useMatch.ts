import { useCallback, useEffect, useState } from 'react'
import { advance, newMatch, opponentMove, restore, undo, type Board, type Session } from '../../lib/escopa-session'
import type { EscopaDeckType, EscopaMatchPlayAction } from '../../lib/escopa-match-controller'
import { useEscopaSoundFx } from '../../lib/escopa-sound'
import type { Panel } from './TableDialog'

const saveKey = 'escopa.match.v1'
const soundKey = 'escopa.sound'
const deckKey = 'escopa.deck'

function load() {
  let deck: EscopaDeckType = 'french'
  try {
    if (localStorage.getItem(deckKey) === 'spanish') deck = 'spanish'
    const stored = localStorage.getItem(saveKey)
    if (stored) return restore(JSON.parse(stored), deck)
  } catch { /* A malformed save should never block a fresh game. */ }
  return newMatch(deck)
}

export function useMatch() {
  const [session, setSession] = useState<Session>()
  const [before, setBefore] = useState<Board>()
  const [panel, setPanel] = useState<Panel>()
  const [sound, setSound] = useState(true)
  const [canSave, setCanSave] = useState(true)
  const { playSound } = useEscopaSoundFx({ enabled: sound, volume: 0.4 })

  const show = useCallback((next: Session, previous?: Board) => {
    setSession(next)
    setBefore(previous)
    setPanel(!previous && next.board.round_complete ? 'result' : undefined)
    try {
      localStorage.setItem(saveKey, JSON.stringify(next.save))
      setCanSave(true)
    } catch { setCanSave(false) }
  }, [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      show(load())
      try { setSound(localStorage.getItem(soundKey) !== 'off') } catch { /* Private storage */ }
    })
    return () => cancelAnimationFrame(frame)
  }, [show])

  function toggleSound() {
    try { localStorage.setItem(soundKey, sound ? 'off' : 'on') } catch { /* Play in memory */ }
    setSound(!sound)
  }

  const play = useCallback((action: EscopaMatchPlayAction) => {
    if (!session || before || panel || session.board.next_player !== action.player) return
    const next = advance(session, action)
    show(next, session.board)
    playSound('card_play')
  }, [before, panel, session, show, playSound])

  useEffect(() => {
    if (!session || panel) return
    const { board, moves } = session
    const fast = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (before) {
      const move = moves[moves.length - 1]
      const duration = move.taken.length ? (move.player ? 1050 : 750) : 420
      const id = window.setTimeout(() => {
        setBefore(undefined)
        if (board.round_complete) setPanel('result')
        if (move.scopa || board.round_complete) playSound('score', { scorePoints: board.round_points?.[0] ?? 2 })
      }, fast ? 100 : duration)
      return () => clearTimeout(id)
    }
    if (board.next_player === 1) {
      const id = window.setTimeout(() => play(opponentMove(board)), fast ? 120 : 680)
      return () => clearTimeout(id)
    }
  }, [session, before, panel, play, playSound])

  function changeDeck(deck: EscopaDeckType) {
    if (!session || before) return
    setSession(restore(session.save, deck))
    try { localStorage.setItem(deckKey, deck) } catch { /* Play in memory */ }
  }

  return {
    session, before, panel, setPanel, play, canSave, sound, toggleSound,
    changeDeck,
    restart: () => show(newMatch(session?.board.scoring_suit === 'OROS' ? 'spanish' : 'french')),
    next: () => { if (session) show(advance(session, null)) },
    takeBack: () => { if (session && !before) show(undo(session)) },
  }
}
