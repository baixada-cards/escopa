import { roundBreakdown } from '../../lib/escopa-engine'
import type { Board } from '../../lib/escopa-session'

export function EscopaScorePad({ board, open }: { board: Board, open: () => void }) {
  return <button className="pad paper" onClick={open} aria-label={`Scorecard, you ${board.score[0]}, Rosa ${board.score[1]}. View round details`}>
    <span className="pin" aria-hidden="true" />
    <span className="scores">
      <span data-testid="escopa-side-you">You <b>{board.score[0]}</b></span>
      <span className="target">First to {board.target_score}</span>
      <span data-testid="escopa-side-villain">Rosa <b>{board.score[1]}</b></span>
    </span>
    <span className="categories">
      {roundBreakdown(board).map(({ name, counts }) =>
        <span key={name}>
          <b>{counts[0]}</b>
          <span>{name}</span>
          <b>{counts[1]}</b>
        </span>)}
    </span>
  </button>
}
