import { isBelo, RANK_VALUES, type Card } from './escopa-engine.ts'
import {
  createEscopaDeck,
  createEscopaMatchController,
  type EscopaDeckType,
  type EscopaMatchController,
  type EscopaMatchPlayAction,
} from './escopa-match-controller.ts'
import { computeCaptureGroups, normalizeCaptureGroupLabels } from './escopa-ui-state.ts'

export type Board = ReturnType<EscopaMatchController['snapshot']>
export type Move = {
  player: 0 | 1
  card: Card
  taken: Card[]
  scopa: boolean
  deal: number
  leftovers: number
}
export type Save = { seed: number, actions: (EscopaMatchPlayAction | null)[] }
export type Session = {
  controller: EscopaMatchController
  board: Board
  moves: Move[]
  save: Save
}

export function dealNumber(board: Board) {
  return 6 - board.stock_remaining / 6
}

export function choices(board: Board, card: Card) {
  const value = RANK_VALUES[card.rank]
  // Keep physically distinct cards selectable, even when they score alike.
  return normalizeCaptureGroupLabels(board.table, value, computeCaptureGroups(board.table, value))
}

// Replay only explicit plays and round boundaries. The same seed reproduces
// every deal, even if the opponent's strategy changes in a future version.
export function restore({ seed, actions }: Save, deckType: EscopaDeckType = 'french'): Session {
  if (!Number.isInteger(seed) || !Array.isArray(actions)) throw new Error('Invalid match')
  let random = seed
  // v1 action logs identify cards by their Spanish IDs. Both decks have the
  // same suit and rank order, so keep those IDs across deck changes and undo.
  const original = createEscopaDeck({ deck_type: 'spanish' })
  const deck = deckType === 'spanish' ? original : createEscopaDeck({ deck_type: deckType })
    .map((card, i) => ({ ...card, id: original[i].id }))
  const controller = createEscopaMatchController({
    deck_type: deckType,
    deck,
    dealer: 1,
    shuffle(cards) {
      for (let i = cards.length - 1; i > 0; i--) {
        random = (Math.imul(1664525, random) + 1013904223) >>> 0
        const j = Math.floor((random / 2 ** 32) * (i + 1))
        const swap = cards[i]
        cards[i] = cards[j]
        cards[j] = swap
      }
      return cards
    },
  })
  const initial = { controller, board: controller.snapshot(), save: { seed, actions: [] }, moves: [] }
  return actions.reduce<Session>(advance, initial)
}

export function newMatch(deckType: EscopaDeckType = 'french') {
  return restore({ seed: Math.floor(Math.random() * 2 ** 32), actions: [] }, deckType)
}

export function advance({ controller, board, save, moves }: Session, action: EscopaMatchPlayAction | null): Session {
  const nextSave = { seed: save.seed, actions: [...save.actions, action] }
  if (action === null) {
    controller.start_next_hand()
    return { controller, board: controller.snapshot(), save: nextSave, moves: [] }
  }
  const { player, captured_card_ids } = action
  const card = board.hands[player].find(item => item.id === action.card_id)
  if (!card || !captured_card_ids) throw new Error('Invalid play')
  controller.play(action)
  const next = controller.snapshot()
  const taken = board.table.filter(item => captured_card_ids.includes(item.id))
  const scopa = next.scopas[player] > board.scopas[player]
  const leftovers = next.round_complete ? board.table.length - taken.length + Number(!taken.length) : 0
  const move = { card, taken, player, scopa, leftovers, deal: dealNumber(board) }
  return { controller, board: next, save: nextSave, moves: [...moves, move] }
}

export function undo(session: Session) {
  const { seed, actions } = session.save
  let end = actions.length - 1
  while (actions[end]?.player === 1) end--
  if (actions[end]?.player !== 0) return session
  return restore({ seed, actions: actions.slice(0, end) }, session.board.scoring_suit === 'OROS' ? 'spanish' : 'french')
}

// Only inspect the public table and Rosa's own cards. Prioritize guaranteed
// points, then majorities. Avoid leaving an easy sweep when possible.
export function opponentMove(board: Board): EscopaMatchPlayAction {
  function worth(card: Card) {
    return 1 + 12 * Number(isBelo(card, board.scoring_suit)) +
      4 * Number(card.rank === '7') + 2 * Number(card.suit === board.scoring_suit)
  }
  const total = board.table.reduce((sum, item) => sum + RANK_VALUES[item.rank], 0)
  const plays = board.hands[1].flatMap(card => {
    const groups = choices(board, card)
    const sets = groups.length ? groups.map(group => group.cards) : [[]]
    return sets.map(cards => {
      const value = RANK_VALUES[card.rank]
      const remaining = total + value - (cards.length ? 15 : 0)
      const risk = remaining >= 5 && remaining <= 14 ? 3 : 0
      const gain = cards.length
        ? cards.reduce((sum, item) => sum + worth(item), worth(card)) + (remaining === 0 ? 20 : 0)
        : -worth(card)
      return { card, cards, score: gain - risk }
    })
  })
  const best = plays.sort((a, b) => b.score - a.score)[0]
  return { player: 1, card_id: best.card.id, captured_card_ids: best.cards.map(item => item.id) }
}
