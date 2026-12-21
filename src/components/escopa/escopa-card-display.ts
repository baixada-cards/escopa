import { isBelo, RANK_VALUES, type Card } from '../../lib/escopa-engine'

const suits = { OROS: 'coins', ESPADAS: 'swords', BASTOS: 'clubs', COPAS: 'cups',
  DIAMONDS: 'diamonds', SPADES: 'spades', HEARTS: 'hearts', CLUBS: 'clubs' }

export function starred(card: Card) {
  return isBelo(card, 'OROS') || isBelo(card, 'DIAMONDS')
}

export function cardName(card: Card) {
  return `${RANK_VALUES[card.rank]} of ${suits[card.suit]}${starred(card) ? ', belo' : ''}`
}

export function equation(cards: Card[]) {
  return cards.map(card => RANK_VALUES[card.rank]).join(' + ') + ' = 15'
}
