import assert from 'node:assert/strict'
import { test } from 'node:test'
import { advance, choices, opponentMove, restore, undo, type Session } from './escopa-session.ts'
import { RANK_VALUES } from './escopa-engine.ts'

function firstMove(session: Session) {
  const { board } = session
  if (board.next_player === 1) return advance(session, opponentMove(board))
  const card = board.hands[0][0]
  return advance(session, {
    player: 0,
    card_id: card.id,
    captured_card_ids: choices(board, card)[0]?.cardIds ?? [],
  })
}

test('replay restores every deal, including a pending opponent turn and finished rounds', () => {
  let session = restore({ seed: 15, actions: [] })
  for (let round = 1; round <= 2; round++) {
    for (let turn = 0; turn < 36; turn++) {
      session = firstMove(session)
      const copy = restore(JSON.parse(JSON.stringify(session.save)))
      assert.deepEqual(copy.board, session.board)
      assert.deepEqual(copy.moves, session.moves)
      assert.equal(session.board.round_number, round)
    }
    assert.equal(session.board.round_complete, true)
    const { captured } = session.board
    assert.equal(new Set([...captured[0], ...captured[1]].map(card => card.id)).size, 40)
    if (round === 1) {
      session = advance(session, null)
      assert.equal(session.moves.length, 0)
      assert.equal(undo(session), session)
      const opening = firstMove(restore(session.save))
      assert.equal(undo(opening), opening, 'cannot undo a round-opening opponent move')
    }
  }
  assert.deepEqual(session.board.score, { 0: 4, 1: 16 })
  assert.equal(session.board.match_complete, true)
})

test('undo rewinds the human move and any reply, including across a deal', () => {
  let session = restore({ seed: 29, actions: [] })
  assert.equal(session.board.scopas[1], 1)
  assert.equal(session.board.table.length, 0)
  for (let i = 0; i < 18; i++) {
    const before = session.board
    session = firstMove(session)
    assert.deepEqual(undo(session).board, before)
    session = firstMove(session)
    assert.deepEqual(undo(session).board, before)
  }
})

test('keeps distinct capture choices and values a belo over an ordinary card', () => {
  const { board } = restore({ seed: 15, actions: [] })
  const [card] = board.hands[0]
  assert.deepEqual(choices(board, card).map(group => group.cards.map(item => RANK_VALUES[item.rank])), [[8, 6], [1, 7, 6]])
  const turn = { ...board, next_player: 1 as const, hands: { 0: [], 1: [card] } }
  assert.deepEqual(opponentMove(turn).captured_card_ids, choices(board, card)[1].cardIds)
  const duplicate = { ...board.table[1], id: 'second-seven', suit: 'BASTOS' as const }
  assert.equal(choices({ ...board, table: [...board.table, duplicate] }, card).length, 4)
})

test('Spanish v1 saves replay identically in French and switch back after a round', () => {
  let spanish = restore({ seed: 15, actions: [] }, 'spanish')
  for (let turn = 0; turn < 36; turn++) spanish = firstMove(spanish)
  const french = restore(spanish.save)
  assert.equal(french.board.scoring_suit, 'DIAMONDS')
  assert.deepEqual(french.board.score, spanish.board.score)
  assert.deepEqual(french.board.round_points, spanish.board.round_points)
  assert.deepEqual(french.moves.map(move => move.card.id), spanish.moves.map(move => move.card.id))
  assert.deepEqual(restore(french.save, 'spanish').board, spanish.board)
  assert.equal(undo(spanish).board.scoring_suit, 'OROS')
})
