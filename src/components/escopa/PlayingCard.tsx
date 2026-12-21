import { RANK_VALUES, type Card, type EscopaSuit } from '../../lib/escopa-engine'
import { starred } from './escopa-card-display'
import { RoyalMint } from './RoyalMint'
import './PlayingCard.css'

const symbols: Record<EscopaSuit, string> = {
  DIAMONDS: 'M0 -11L7.7 0 0 11 -7.7 0Z',
  SPADES: 'M0 -11C-3 -6 -10 -2 -10 3C-10 9 -3 10 -1 5Q-1 9 -4 11H4Q1 9 1 5C3 10 10 9 10 3C10 -2 3 -6 0 -11Z',
  HEARTS: 'M0 10Q-10 1 -10 -4C-10 -11 -3 -11 0 -6C3 -11 10 -11 10 -4Q10 1 0 10Z',
  CLUBS: 'M-1 5C-6 11 -12 6 -10 1Q-9 -2 -5 -2C-10 -14 10 -14 5 -2Q9 -2 10 1C12 6 6 11 1 5Q1 9 4 11H-4Q-1 9 -1 5Z',
  OROS: 'M0 -10A10 10 0 1 1 0 10A10 10 0 1 1 0 -10M0 -7A7 7 0 1 1 0 7A7 7 0 1 1 0 -7M0 -6L1.8 -1.8 6 0 1.8 1.8 0 6 -1.8 1.8 -6 0 -1.8 -1.8Z',
  ESPADAS: 'M0 -12L2.1 -6V3L7 1.8V5L1.5 5.5V9H3V11H-3V9H-1.5V5.5L-7 5V1.8L-2.1 3V-6Z',
  COPAS: 'M-9 -10H9V-8H-9ZM-8 -7H8Q8 2 1.5 3V7L6 9V10H-6V9L-1.5 7V3Q-8 2 -8 -7Z',
  BASTOS: 'M-4 -9L0 -11L4 -9L3 -3L5 -4L5 -1L2 1L1 8H-1L-2 3L-5 1V-2L-3 -1ZM-2 9H2V11H-2Z',
}

export function DeckArt() {
  return <svg className="deck-art" width="0" height="0" aria-hidden="true">
    <defs>
      <RoyalMint />
      <pattern id="lattice" width="12" height="16" patternUnits="userSpaceOnUse">
        <path d="M0 8 L6 0 L12 8 L6 16 Z" fill="none" stroke="currentColor" strokeWidth=".55" />
        <path d="M6 5 L8 8 L6 11 L4 8 Z" fill="currentColor" />
      </pattern>
      <g id="reverse" fill="none" stroke="currentColor">
        <rect x="7" y="7" width="86" height="132" rx="4" strokeWidth="1.2" />
        <rect x="10" y="10" width="80" height="126" rx="2" fill="url(#lattice)" opacity=".18" />
        <circle cx="50" cy="73" r="24" fill="var(--card-back-b)" strokeWidth="1.2" />
        <circle cx="50" cy="73" r="20" strokeDasharray="1 2" strokeWidth="1.5" />
        {Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45} 50 73)`}
          d="M50 55 L54 69 L50 73 L46 69 Z" strokeWidth=".9" />)}
        <circle cx="50" cy="73" r="4" fill="currentColor" />
      </g>
    </defs>
  </svg>
}

const pips: Record<number, [number, number][]> = {
  1: [[50, 73]],
  2: [[50, 26], [50, 120]],
  3: [[50, 23], [50, 73], [50, 123]],
  4: [[38, 28], [62, 28], [38, 118], [62, 118]],
  5: [[38, 28], [62, 28], [50, 73], [38, 118], [62, 118]],
  6: [[38, 28], [62, 28], [38, 73], [62, 73], [38, 118], [62, 118]],
  7: [[38, 26], [62, 26], [50, 50], [38, 74], [62, 74], [38, 120], [62, 120]],
}

function FrenchCenter({ card }: { card: Card }) {
  const symbol = symbols[card.suit]
  const value = RANK_VALUES[card.rank]
  if (value <= 7) return pips[value].map(([x, y]) =>
    <path key={`${x}-${y}`} d={symbol} transform={`translate(${x} ${y}) rotate(${y > 75 ? 180 : 0}) scale(${value === 1 ? 2.7 : .83})`} />)
  return <>
    <g transform="translate(50 40)">
      <path d="M-16 -9L-9 -3L-7 -10L-3 -5L0 -14L3 -5L7 -10L9 -3L16 -9L12 3H-12ZM-12 5H12V8H-12Z" />
      <path fill="#fbf3dd" d="M-2 0L0 -4L2 0L0 2Z" />
    </g>
    <text x="50" y="90" fontSize="52">{card.rank}</text>
    <path d={symbol} transform="translate(50 112)" />
  </>
}

function Face({ card }: { card: Card }) {
  const value = RANK_VALUES[card.rank]
  const ten = value === 10
  const french = ['DIAMONDS', 'SPADES', 'HEARTS', 'CLUBS'].includes(card.suit)
  return <>
    {[0, 180].map(turn => <g key={turn} transform={`rotate(${turn} 50 73)`}>
      {french ? <path d="M29 5H95V90 M31 7H93V88" stroke="#ac8341" strokeWidth=".8" fill="none" /> :
        <g stroke="#906637" fill="none">
          <path strokeWidth=".85" d="M32 5H88Q89 11 95 12V90" />
          <path strokeWidth=".42" d="M35 7H86Q88 13 93 14V87" />
          <path fill="#906637" stroke="none" d="M28 5L31 3.7L35 5L31 6.3ZM95 94L93.7 90L95 87L96.3 90ZM92.5 4L94 6L96 7.5L94 8L92.5 10L92 8L90 7.5L91.5 6Z" />
        </g>}
      <text x={ten ? 16 : 15} y={ten ? 25 : 30} fontSize={ten ? 23 : 31} letterSpacing={ten ? -1 : 0}>{value}</text>
      <path fillRule="evenodd" d={symbols[card.suit]} transform={ten ? 'translate(16 37) scale(.83)' : 'translate(15 43) scale(.83)'} />
    </g>)}
    {french ? <FrenchCenter card={card} /> : <use className="etching" href={`#${card.suit}`} />}
    {starred(card) && <path transform="translate(81 19) scale(.85)" d="M0 -7L1.9 -2.3L7 -2.2L3 1L4.4 6L0 3L-4.4 6L-3 1L-7 -2.2L-1.9 -2.3Z" fill="#ac6d17" stroke="#7b450f" strokeWidth=".5" />}
  </>
}

export function PlayingCard({ card }: { card?: Card }) {
  return <span className={`card ${card?.suit ?? 'back'}`} aria-hidden="true">
    <svg viewBox="0 0 100 146" fill="currentColor" textAnchor="middle">
      {card ? <Face card={card} /> : <use href="#reverse" />}
    </svg>
  </span>
}
