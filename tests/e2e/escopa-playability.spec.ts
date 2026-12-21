import { expect, type Page, test } from '@playwright/test'

// A real shuffled match. Only the initial seed is fixed, so reloads must
// recover the actual actions written by the app.
async function start(page: Page, seed = 15) {
  await page.addInitScript(seed => {
    const key = 'escopa.match.v1'
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ seed, actions: [] }))
  }, seed)
  await page.goto('/')
  for (const id of ['root', 'table', 'hero-hand', 'villain-hand', 'deck-dock', 'side-you', 'side-villain']) {
    await expect(page.getByTestId('escopa-' + id)).toBeVisible()
  }
  await expect(page.getByRole('status')).toHaveText('Your turn')
  await expect(page.getByTestId('escopa-hero-hand').getByRole('button')).toHaveCount(3)
}

async function inBounds(page: Page) {
  const layout = await page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
    const controls = box('.actions')
    const hand = box('.hand-card[aria-pressed=true] .card')
    const toolbar = box('.toolbar')
    const sheet = box('.pad')
    const cards = Array.from(document.querySelectorAll('.board .card'), el => el.getBoundingClientRect())
    return {
      width: document.documentElement.scrollWidth - innerWidth,
      height: document.documentElement.scrollHeight - innerHeight,
      overlap: controls.bottom > hand.top && controls.left < hand.right && controls.right > hand.left,
      covered: cards.some(card => card.bottom > toolbar.top ||
        (card.top < sheet.bottom && card.bottom > sheet.top && card.left < sheet.right && card.right > sheet.left)),
      minTarget: Math.min(...Array.from(document.querySelectorAll('.hand-card, .actions button, .toolbar button'), el =>
        Math.min(el.clientWidth, el.clientHeight))),
    }
  })
  expect(layout.width).toBeLessThanOrEqual(1)
  expect(layout.height).toBeLessThanOrEqual(1)
  expect(layout.overlap).toBe(false)
  expect(layout.covered).toBe(false)
  expect(layout.minTarget).toBeGreaterThanOrEqual(40)
}

test('preview, switch sets, capture, watch the reply, reload and undo', async ({ page }, info) => {
  await page.setViewportSize({ width: 1366, height: 900 })
  await start(page)
  const hand = page.getByTestId('escopa-hero-hand').getByRole('button')
  await expect(page.getByTestId('escopa-table')).toContainText('You')
  await page.screenshot({ path: info.outputPath('desktop.png'), animations: 'disabled' })
  await hand.first().click()
  await expect(hand).toHaveCount(3)
  await expect(page.getByRole('status')).toHaveText('1 + 8 + 6 = 15')
  await page.getByRole('button', { name: 'Next capture' }).click()
  await expect(page.getByRole('status')).toHaveText('1 + 1 + 7 + 6 = 15')
  await expect(page.locator('.marked')).toHaveCount(3)
  await inBounds(page)
  await page.screenshot({ path: info.outputPath('choice.png') })
  await page.getByRole('button', { name: 'Capture', exact: true }).click()
  await expect(hand).toHaveCount(2)
  await expect(page.locator('.played')).toHaveCount(1)
  await expect(page.getByRole('status')).toContainText('Rosa swept the table')
  await expect(page.getByRole('status')).toHaveText('Your turn')
  await expect(page.locator('.field-card')).toHaveCount(0)
  await page.reload()
  await expect(hand).toHaveCount(2)
  await page.getByRole('button', { name: 'History' }).click()
  await expect(page.getByRole('dialog')).toContainText('1 + 1 + 7 + 6 = 15')
  await expect(page.getByRole('dialog')).toContainText('Scopa!')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(hand).toHaveCount(3)
  await expect(page.locator('.field-card')).toHaveCount(4)
  await page.reload()
  await expect(hand).toHaveCount(3)
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled()
})

test('one click takes the only capture even with a different set selected', async ({ page }) => {
  await start(page)
  const hand = page.getByTestId('escopa-hero-hand').getByRole('button')
  await hand.first().click()
  await page.getByRole('button', { name: 'Next capture' }).click()
  await expect(page.getByRole('status')).toHaveText('1 + 1 + 7 + 6 = 15')
  await page.getByRole('button', { name: '6 of spades, Capture' }).click()
  await expect(hand).toHaveCount(2)
  await expect(page.locator('#confirm-play')).toHaveCount(0)
  await expect(page.getByRole('status')).toHaveText('You captured 6 + 1 + 8 = 15')
  await expect(page.getByRole('status')).toHaveText('Your turn')
  await page.getByRole('button', { name: 'History' }).click()
  await expect(page.getByRole('dialog')).toContainText('6 + 1 + 8 = 15')
})

test.describe('touch', () => {
  test.use({ hasTouch: true })
  test('tap table cards to switch captures and keep controls clear of the hand', async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await start(page)
    await page.screenshot({ path: info.outputPath('mobile.png'), animations: 'disabled' })
    await page.getByRole('button', { name: '1 of hearts, Capture' }).tap()
    await page.getByRole('button', { name: /7 of diamonds, belo, choose/ }).tap()
    await expect(page.getByRole('status')).toHaveText('1 + 1 + 7 + 6 = 15')
    for (const [width, height] of [[390, 844], [320, 568], [568, 320], [844, 390], [810, 900], [1280, 720]]) {
      await page.setViewportSize({ width, height })
      await page.screenshot({ path: info.outputPath(`choice-${width}.png`), animations: 'disabled' })
      await inBounds(page)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: 'Cancel selection' }).tap()
    await page.getByRole('button', { name: '4 of spades, Discard' }).tap()
    await expect(page.locator('#confirm-play')).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText('You discarded 4 of spades')
    await expect(page.getByRole('status')).toHaveText('Your turn')
    await page.getByRole('button', { name: /Scorecard/ }).tap()
    await expect(page.getByRole('dialog')).toContainText('Most diamonds')
    await page.getByRole('button', { name: 'Close' }).tap()
    await page.getByRole('button', { name: 'How to play' }).tap()
    await expect(page.getByRole('dialog')).toContainText('Make 15')
  })
})

test('opening scopa, keyboard play, sound preference and protected restart', async ({ page }) => {
  await start(page, 29)
  await expect(page.getByText('Rosa took the opening table for 1 scopa')).toBeVisible()
  await page.getByRole('button', { name: 'Mute sound' }).click()
  await page.keyboard.press('1')
  await page.keyboard.press('Enter')
  await expect(page.locator('.hand-card')).toHaveCount(2)
  await page.getByRole('button', { name: 'New match' }).click()
  await page.getByRole('button', { name: 'Keep playing' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Enable sound' })).toBeVisible()
  await expect(page.locator('.hand-card')).toHaveCount(2)
  await page.getByRole('button', { name: 'New match' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'New match' }).click()
  await expect(page.locator('.hand-card')).toHaveCount(3)
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled()
})

test('play two full rounds with reduced motion, see the final score and rematch', async ({ page }, info) => {
  test.setTimeout(90_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  const dialog = page.getByRole('dialog')
  for (let round = 1; round <= 2; round++) {
    for (let turn = 0; turn < 18; turn++) {
      await expect(page.getByRole('status')).toHaveText('Your turn')
      await expect(page.getByText(`Deal ${Math.floor(turn / 3) + 1} of 6`)).toBeVisible()
      await page.getByTestId('escopa-hero-hand').getByRole('button').first().click()
      const confirm = page.locator('#confirm-play')
      if (await confirm.isVisible()) {
        await expect(page.getByRole('button', { name: 'Next capture' })).toBeVisible()
        await confirm.click()
      }
    }
    await expect(dialog).toContainText('Points earned')
    await page.screenshot({ path: info.outputPath(`round-${round}.png`) })
    if (round === 1) await dialog.getByRole('button', { name: 'Next round' }).click()
  }
  await expect(dialog).toContainText('Rosa won the match')
  await expect(dialog.getByRole('row', { name: 'Match score 4 16' })).toBeVisible()
  await page.reload()
  await expect(dialog).toContainText('Rosa won the match')
  await dialog.getByRole('button', { name: 'New match' }).click()
  await expect(page.getByText('Round 1')).toBeVisible()
  await expect(page.getByRole('button', { name: /Scorecard, you 0, Rosa 0/ })).toBeVisible()
})

test('a crowded phone table keeps eight cards separate and all nine captures reachable', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page, 473)
  for (let turn = 0; turn < 3; turn++) {
    await expect(page.getByRole('status')).toHaveText('Your turn')
    const discard = page.getByTestId('escopa-hero-hand').getByRole('button', { name: /Discard/ }).first()
    await discard.click()
    await expect(page.locator('#confirm-play')).toHaveCount(0)
  }
  await expect(page.getByRole('status')).toHaveText('Your turn')
  await expect(page.locator('.field-card')).toHaveCount(8)
  await page.getByTestId('escopa-hero-hand').getByRole('button').first().click()
  await expect(page.getByText('1 / 9')).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByText('9 / 9')).toBeVisible()
  await inBounds(page)
  const positions = await page.locator('.field-card').evaluateAll(cards => cards.map(card => card.getBoundingClientRect()))
  for (const [i, box] of positions.entries()) {
    expect(box.width).toBeGreaterThan(40)
    for (const other of positions.slice(i + 1)) {
      expect(box.bottom < other.top || box.top > other.bottom || box.left > other.right || box.right < other.left).toBe(true)
    }
  }
  await page.screenshot({ path: info.outputPath('crowded.png') })
})

test('deck changes preserve the deal, scoring suit, history and saved progress', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const score = page.getByRole('button', { name: /Scorecard/ })
  const saved = () => page.evaluate(() => localStorage.getItem('escopa.match.v1'))
  await expect(button('7 of diamonds, belo')).toBeVisible()
  await button('Change deck').click()
  await expect(button('French')).toHaveAttribute('aria-pressed', 'true')
  await button('Spanish').click()
  await expect(button('Spanish')).toHaveAttribute('aria-pressed', 'true')
  await page.screenshot({ path: info.outputPath('deck-options.png') })
  await button('Back to table').click()
  await expect(button('7 of coins, belo')).toBeVisible()
  await page.screenshot({ path: info.outputPath('spanish.png') })
  await button('4 of swords, Discard').click()
  await expect(page.getByRole('status')).toHaveText('Your turn')
  const progress = await saved()
  await page.reload()
  await expect(page.locator('.hand-card')).toHaveCount(2)
  await expect(button('6 of swords, Discard')).toBeVisible()
  await score.click()
  await expect(page.getByRole('dialog')).toContainText('Most coins')
  await button('Close').click()
  await button('Change deck').click()
  await button('French').click()
  await button('Back to table').click()
  await expect(button('6 of spades, Discard')).toBeVisible()
  await page.reload()
  await expect(button('6 of spades, Discard')).toBeVisible()
  expect(await saved()).toBe(progress)
  await button('History').click()
  await expect(page.getByRole('dialog')).toContainText('4 of spades')
  await button('Close').click()
  await button('Undo').click()
  await expect(button('4 of spades, Discard')).toBeVisible()
})
