'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { RANK_VALUES, type Card } from '../../lib/escopa-engine'
import { choices, dealNumber, type Move } from '../../lib/escopa-session'
import type { EscopaCaptureGroup } from '../../lib/escopa-ui-state'
import { cardName, equation } from './escopa-card-display'
import { EscopaScorePad } from './EscopaScorePad'
import { Icon } from './Icon'
import { DeckArt, PlayingCard } from './PlayingCard'
import { TableDialog } from './TableDialog'
import { useCardMotion } from './useCardMotion'
import { useMatch } from './useMatch'
import './EscopaTableFoundation.css'

function moveLabel(move: Move) {
  const who = move.player ? 'Rosa' : 'You'
  if (!move.taken.length) return `${who} discarded ${cardName(move.card)}`
  return `${who} ${move.scopa ? 'swept the table' : 'captured'} ${equation([move.card, ...move.taken])}`
}

function fan(index: number, count: number) {
  const offset = index - (count - 1) / 2
  return { '--offset': offset, '--rise': Math.abs(offset) } as CSSProperties
}

export function EscopaTableFoundation() {
  const { session, before, panel, setPanel, play, sound, toggleSound, changeDeck, restart, next, takeBack, canSave } = useMatch()
  const [selection, setSelection] = useState<{ card: Card, index: number }>()
  const [hover, setHover] = useState<Card>()

  const board = before ?? session?.board
  const active = !before && board?.next_player === 0
  const selected = selection?.card
  const preview = active ? selected ?? hover : undefined
  const groups = board && preview ? choices(board, preview) : []
  const index = selection?.index ?? 0
  const group = groups[index]
  const last = session?.moves.at(-1)
  const moving = before && last
  const root = useCardMotion(board, moving)
  const targets = moving?.taken ?? group?.cards ?? []
  const hand = board?.hands[0].filter(card => card.id !== moving?.card.id) ?? []

  function clear() {
    setSelection(undefined)
    setHover(undefined)
  }

  function cycle(delta: number) {
    if (selected && groups.length) setSelection({ card: selected, index: (index + delta + groups.length) % groups.length })
  }

  function playCard(card: Card, capture?: EscopaCaptureGroup) {
    if (!active) return
    play({ player: 0, card_id: card.id, captured_card_ids: capture?.cardIds ?? [] })
    clear()
  }

  function choose(card: Card, available: EscopaCaptureGroup[]) {
    if (available.length <= 1) playCard(card, available[0])
    else if (selected === card) playCard(card, group)
    else setSelection({ card, index: 0 })
  }

  useEffect(() => {
    if (!active || panel) return
    function press(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
      const card = hand[Number(event.key) - 1]
      if (card) {
        setSelection({ card, index: 0 })
        document.querySelectorAll<HTMLButtonElement>('.hand-card')[hand.indexOf(card)]?.focus()
      } else if (event.key === 'Escape') clear()
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') cycle(event.key === 'ArrowRight' ? 1 : -1)
      else if (event.key === 'Enter' && selected && !(event.target instanceof HTMLButtonElement)) playCard(selected, group)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  })

  if (!board || !session) return <main className="game" aria-busy="true" />
  const table = moving ? [...board.table, moving.card] : board.table
  const backs = board.hands[1].length - (moving?.player ?? 0)
  const opening = !last && board.scopas[board.dealer]
  const options = hand.map(card => choices(board, card))
  const instruction = preview && group ? equation([preview, ...group.cards])
    : !options.some(list => list.length) ? 'No capture available. Choose a discard.'
    : !last ? 'Choose a card to make 15.' : ''
  const result = board.round_complete
  const status = moving ? moveLabel(moving) : result ? `You ${board.score[0]} – ${board.score[1]} Rosa`
    : !active ? 'Rosa is thinking…' : selected ? (group ? equation([selected, ...group.cards]) : 'Leave on the table?')
    : 'Your turn'
  const deal = dealNumber(board)
  const rows = table.length <= 5 ? 1 : table.length <= 12 ? 2 : 3
  const columns = Math.max(4, Math.ceil(table.length / rows))

  return <main className="game" data-testid="escopa-root">
    <DeckArt />
    <section ref={root} className="board" aria-label="Escopa table" data-testid="escopa-table"
      onClick={event => { if (!(event.target as Element).closest('button')) clear() }}>
      <EscopaScorePad board={board} open={() => setPanel('score')} />
      <div className="stock" data-testid="escopa-deck-dock">
        <div className={board.stock_remaining ? 'stack' : 'empty'}>{board.stock_remaining > 0 && <PlayingCard />}</div>
        <span>{board.stock_remaining} left</span>
      </div>
      <div className="opponent" data-testid="escopa-villain-hand">
        <div className="opponent-label">Rosa</div>
        <div className="backs" role="img" aria-label={`Rosa has ${backs} cards`}>
          {Array.from({ length: backs }, (_, i) => <span key={i} data-position={`back-${i}`} style={fan(i, backs)}><PlayingCard /></span>)}
        </div>
        <div className="last-move">
          {opening ? `${board.dealer ? 'Rosa' : 'You'} took the opening table for ${opening} ${opening === 1 ? 'scopa' : 'scopas'}` :
            last && !moving ? moveLabel(last) : null}
        </div>
      </div>

      <div className="field" role="group" aria-label="Cards on the table">
        <div className={`spread ${moving?.taken.length ? 'sweep' : ''} ${moving?.player ? 'away' : ''}`}
          style={{ '--cols': columns, '--rows': rows } as CSSProperties}>
          {table.map((card, i) => {
            const played = moving?.card === card
            const marked = targets.includes(card) || (played && targets.length > 0)
            const alternate = selected && groups.findIndex(candidate => candidate.cards.includes(card))
            const canSwitch = typeof alternate === 'number' && alternate >= 0 && !marked
            return <button key={card.id} data-position={card.id} disabled={!canSwitch}
              aria-label={`${cardName(card)}${marked ? ', selected for capture' : canSwitch ? ', choose this capture' : ''}`}
              className={`field-card ${marked ? 'marked' : ''} ${played ? 'played' : ''}`}
              style={{ '--angle': `${[-2.8, 1.6, -1.3, 2.9, -.8][i % 5]}deg` } as CSSProperties}
              onClick={() => { if (selected && canSwitch) setSelection({ card: selected, index: alternate }) }}>
              <PlayingCard card={card} />
              {marked && !moving && <span className="tick"><Icon name="check" size={17} /></span>}
            </button>
          })}
          {!table.length && <span className="clear-table">{result ? board.match_complete ? 'Match complete' : 'Round complete' : last?.scopa || opening ? 'Scopa!' : 'Empty table'}</span>}
        </div>
      </div>

      <div className={moving ? 'turn in-play' : 'turn'}>
        <div className="turn-heading" role="status">{status}</div>
        {result ? <button className="primary" onClick={() => setPanel('result')}>View results</button> :
          selected ? <div className="actions">
            {groups.length > 1 && <div className="cycle">
              <button aria-label="Previous capture" onClick={() => cycle(-1)}><Icon name="prev" /></button>
              <span>{index + 1} / {groups.length}</span>
              <button aria-label="Next capture" onClick={() => cycle(1)}><Icon name="next" /></button>
            </div>}
            <button id="confirm-play" className="primary" onClick={() => playCard(selected, group)}>
              {group ? group.isScopaPotential ? 'Scopa!' : 'Capture' : `Discard ${RANK_VALUES[selected.rank]}`}
            </button>
            <button aria-label="Cancel selection" onClick={clear}><Icon name="close" /></button>
          </div> : <div className="instruction">{active ? instruction : moving?.scopa ? 'Scopa! +1 point' : ''}</div>}
      </div>

      <div className="hand" data-testid="escopa-hero-hand" role="group" aria-label="Your hand">
        {hand.map((card, i) => {
          const available = options[i]
          const label = available.length ? available[0].isScopaPotential ? 'Scopa' : 'Capture' : 'Discard'
          return <button className="hand-card" key={card.id} data-position={card.id} disabled={!active} aria-pressed={selected === card}
            aria-label={`${cardName(card)}, ${label}`} style={fan(i, hand.length)}
            onPointerEnter={event => { if (event.pointerType === 'mouse' && active) setHover(card) }}
            onPointerLeave={() => setHover(undefined)}
            onClick={() => choose(card, available)}>
            <PlayingCard card={card} />
            <span className={available.length ? 'possible' : ''}>{active && <>
              {available.length > 0 && <Icon name="Scopas" size={14} />}{label}
            </>}</span>
          </button>
        })}
      </div>

      {!canSave && <div role="alert">Match saving unavailable</div>}
    </section>

    <footer className="toolbar">
      <h1>Escopa</h1>
      <div className="progress">
        <span>Round {board.round_number}</span>
        <span>Deal {deal} of 6</span>
      </div>
      <nav aria-label="Game controls">
        <button disabled={!!moving || !session.moves.some(move => !move.player)}
          onClick={() => { clear(); takeBack() }}><Icon name="undo" />Undo</button>
        <button onClick={() => setPanel('history')}><Icon name="history" />History</button>
        <button aria-label="Change deck" title="Change deck" disabled={!!moving}
          onClick={() => setPanel('deck')}><Icon name="deck" />Deck</button>
        <button aria-label="How to play" title="How to play" onClick={() => setPanel('rules')}>
          <Icon name="book" /><span>How to play</span><span className="compact-label">Rules</span>
        </button>
        <button aria-label={sound ? 'Mute sound' : 'Enable sound'} title={sound ? 'Mute sound' : 'Enable sound'} onClick={toggleSound}>
          <Icon name={sound ? 'sound' : 'mute'} /><span className="compact-label">{sound ? 'Sound' : 'Muted'}</span>
        </button>
        <button aria-label="New match" title="New match" onClick={() => setPanel('restart')}>
          <Icon name="reset" /><span>New match</span><span className="compact-label">New</span>
        </button>
      </nav>
    </footer>

    {panel && <TableDialog panel={panel} session={session} close={() => setPanel(undefined)}
      changeDeck={deck => { clear(); changeDeck(deck) }}
      restart={() => { clear(); restart() }} next={() => { clear(); next() }} />}
  </main>
}
