import { useEffect, useRef } from 'react'
import { roundBreakdown } from '../../lib/escopa-engine'
import type { EscopaDeckType } from '../../lib/escopa-match-controller'
import type { Session } from '../../lib/escopa-session'
import { cardName, equation } from './escopa-card-display'
import { Icon } from './Icon'
import { PlayingCard } from './PlayingCard'

export type Panel = 'rules' | 'restart' | 'history' | 'score' | 'result' | 'deck'

const titles = {
  deck: 'Choose your deck',
  rules: 'How to play',
  restart: 'Start a new match?',
  history: 'Move history',
  score: 'Round scorecard',
  result: 'Round complete',
}

function Rules({ french }: { french: boolean }) {
  const suit = french ? 'diamond' : 'coin'
  return <>
    <p>Reach 15 points to win. You play against Rosa, the computer. Your match saves on this device.</p>
    <h3>Make 15</h3>
    <p>Choose a card from your hand. Its number plus the highlighted table cards must add up to 15. For example, play a 6 to take a 7 and a 2. You keep all three.</p>
    <p>Tap a card to play it. If it can’t make 15, it stays on the table. If there’s one capture, you take it immediately.</p>
    <p>When there’s more than one capture, use the arrows or tap a dashed table card to change the set. Press Capture or tap your hand card again to confirm.</p>
    <h3>Earn points</h3>
    <ul>
      <li>Clear the table for a <strong>scopa</strong> worth one point.</li>
      <li>Each starred {suit} (1, 7, 8 or 10) is a <strong>belo</strong> worth one point.</li>
      <li>Most {suit}s, most sevens and most cards each earn one point. Ties earn zero.</li>
    </ul>
    <h3>Six deals per round</h3>
    <p>When both hands run out, each player gets three more cards. After the last deal, the last captor takes leftovers without a scopa. If nobody captured, the dealer takes them.</p>
    <p>The dealer alternates and plays second. If the four opening cards form one or two sets of 15 using every card, the dealer takes them and scores that many scopas.</p>
    <p>Points count at round end. If both reach 15, the higher score wins. Play another round if tied.</p>
    <h3>Keyboard</h3>
    <p>Press 1, 2 or 3 to select a card. Use the arrow keys to change captures, Enter to confirm and Escape to cancel.</p>
  </>
}

function History({ session: { moves, board } }: { session: Session }) {
  const opening = board.scopas[board.dealer] - moves.filter(move => move.player === board.dealer && move.scopa).length
  return <ol className="log">
    {!moves.length && !opening && <li>No moves yet this round.</li>}
    {moves.slice().reverse().map(({ player, card, taken, deal, scopa }) =>
      <li key={card.id}>
        <small>Deal {deal}</small>
        <div>
          <strong>{player ? 'Rosa' : 'You'} {taken.length ? 'captured' : 'discarded'}</strong>
          <div>{taken.length ? equation([card, ...taken]) : cardName(card)}{scopa && ' • Scopa!'}</div>
        </div>
        <div className="mini-cards">
          {[card, ...taken].map(item => <span key={item.id} role="img" aria-label={cardName(item)}><PlayingCard card={item} /></span>)}
        </div>
      </li>)}
    {opening > 0 && <li>{board.dealer ? 'Rosa' : 'You'} took the opening table for {opening} {opening === 1 ? 'scopa' : 'scopas'}.</li>}
  </ol>
}

function Score({ session: { board, moves } }: { session: Session }) {
  const leftovers = moves.at(-1)?.leftovers
  const captor = board.last_captor ?? board.dealer
  return <>
    <table>
      <thead><tr><th>Round {board.round_number}</th><th>You</th><th>Rosa</th></tr></thead>
      <tbody>
        {roundBreakdown(board).map(({ name, counts, points, majority }) =>
          <tr key={name}>
            <td>{majority ? 'Most ' + name.toLowerCase() : name}</td>
            {([0, 1] as const).map(i => <td key={i}>
              {counts[i]} {points[i] > 0 && <strong>+{points[i]}</strong>}
            </td>)}
          </tr>)}
        {board.round_points && <tr className="points"><td>Points earned</td><td>+{board.round_points[0]}</td><td>+{board.round_points[1]}</td></tr>}
        <tr className="points"><td>Match score</td><td>{board.score[0]}</td><td>{board.score[1]}</td></tr>
      </tbody>
    </table>
    {!!leftovers && <p>{captor ? 'Rosa' : 'You'} took {leftovers} remaining {leftovers === 1 ? 'card' : 'cards'} {board.last_captor == null ? 'as dealer' : 'for the last capture'}.</p>}
    <p>{board.round_complete
      ? board.score[0] === board.score[1] && board.score[0] >= board.target_score
        ? 'Tied at the target. Play another round to decide the match.'
        : 'Each scopa and belo earns a point. Tied majorities earn none.'
      : 'The + numbers show points if the round ended now. They count toward the match after all six deals.'}</p>
  </>
}

type Props = {
  panel: Panel
  changeDeck: (deck: EscopaDeckType) => void
  session: Session
  close: () => void
  restart: () => void
  next: () => void
}

export function TableDialog({ panel, session, close, changeDeck, restart, next }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  const { board } = session
  const french = board.scoring_suit === 'DIAMONDS'
  const result = panel === 'result'
  const title = result && board.match_complete
    ? board.score[0] > board.score[1] ? 'You won the match!' : 'Rosa won the match'
    : titles[panel]
  return <dialog className="paper" ref={dialog} aria-labelledby="panel-title"
    onCancel={event => { event.preventDefault(); close() }}
    onClick={event => { if (event.target === dialog.current) close() }}>
    <div className="sheet">
      <button className="close" aria-label="Close" onClick={close}><Icon name="close" /></button>
      <h2 id="panel-title">{title}</h2>
      {panel === 'deck' && <>
        <div className="decks">
          {(['french', 'spanish'] as const).map(deck => {
            const isFrench = deck === 'french'
            const selected = isFrench === french
            const label = isFrench ? 'French' : 'Spanish'
            return <button key={deck} aria-label={label} aria-pressed={selected}
              onClick={() => { if (!selected) changeDeck(deck) }}>
              <span className="deck-preview">
                <PlayingCard card={{ rank: '6', suit: isFrench ? 'SPADES' : 'ESPADAS', id: 'preview-6' }} />
                <PlayingCard card={{ rank: '7', suit: isFrench ? 'DIAMONDS' : 'OROS', id: 'preview-7' }} />
              </span>
              <span>{selected && <Icon name="check" size={15} />} {label}</span>
            </button>
          })}
        </div>
        <p>Your hand and score stay the same. {french ? 'Diamonds' : 'Coins'} earn the suit bonus.</p>
      </>}
      {panel === 'rules' && <Rules french={french} />}
      {panel === 'history' && <History session={session} />}
      {(panel === 'score' || result) && <Score session={session} />}
      {panel === 'restart' && <p>This replaces the current match and its saved progress.</p>}
      <div className="dialog-actions">
        {panel === 'restart' && <button onClick={close}>Keep playing</button>}
        {panel === 'restart' || (result && board.match_complete)
          ? <button className="primary" onClick={restart}>New match</button>
          : result ? <button className="primary" onClick={next}>Next round</button>
          : <button className="primary" onClick={close}>Back to table</button>}
      </div>
    </div>
  </dialog>
}
