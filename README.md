# Escopa · Baixada

A tactile, local two-player Escopa table from
[Baixada](https://baixada.cards). It includes the game rules, executable
fixtures, deterministic opponent, complete browser application, and responsive
interaction tests in one purposeful repository.

Escopa is independent from Truco. It shares Baixada's walnut, paper, Spanish
card, and brass visual language through an exact signed
[`design-system`](https://github.com/baixada-cards/design-system) revision,
but owns its rules and product behavior here.

## Playing a match

You lead the first round against Rosa, a local computer opponent. Each card
shows its capture value. The four starred diamonds (or coins in the Spanish deck) are belos. Tap a hand card
to play it immediately. If it can capture more than one set, use the arrows
or tap a dashed table card to change sets. Press Capture or tap the same
hand card again to confirm. On a keyboard, use 1–3 to select, the
arrow keys to switch sets, Enter to play and Escape to cancel.

Open the scorecard for the current counts and provisional points. Each
round has six deals. Scores settle after the last deal, and the first player
to reach 15 with a lead wins. The rules panel explains opening sweeps,
leftovers and ties.

History lists moves in the current round. Undo takes back your last play
and Rosa’s reply, including across a deal, until you start the next round.
A versioned shuffle seed and action log in browser storage restore the
match after reload. If storage is unavailable, you can still play in memory.

The table defaults to the French deck. Choose **Deck** to switch to the
Spanish deck without restarting the match. Your choice is saved on this
device. The engine supports both 40-card decks and is checked against
33 executable fixtures.

## Develop

Requirements: Node 24.12 and pnpm 10.26.

```sh
sfw pnpm install --frozen-lockfile
make check
pnpm test:e2e
```

The app runs on the usual Next.js development port when started by a person:

```sh
pnpm dev
```

Agents reserve port 3000 for the user's own session; Playwright starts the
production build on port 3002.

## Repository map

- `rules/RULESET.md` — canonical two-player rules.
- `rules/fixtures/` — the `escopa-fixture/v1` executable corpus and schema.
- `src/lib/escopa-engine.ts` — fixture-facing rules implementation.
- `src/lib/escopa-match-controller.ts` — deck, redeal, round, and match flow.
- `src/lib/escopa-session.ts` — replay, undo, capture options, and local strategy.
- `src/components/escopa/` — the table and interaction components.
- `app/` — the standalone Next.js entrypoint and Escopa icon.
- `tests/e2e/` — desktop/mobile playability and layout checks.

## Dependency policy

`dependencies.lock.json` and `package.json` pin the same full
`baixada-cards/design-system` commit. The package's Git `prepare` hook builds
its JavaScript/declaration surface; Escopa imports the explicit canonical CSS
export. Moving branches and sibling paths are rejected by `make check`.

The package is private from npm during migration. The repository itself is
public and MIT-licensed.
