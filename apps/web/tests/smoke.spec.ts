/**
 * Smoke test: create room → 3 more players join → host starts → all tap Ready → clue phase begins.
 * Requires the game server running on NEXT_PUBLIC_SERVER_URL (default http://localhost:3001).
 * Run: pnpm --filter @imposter-word/server dev  (in a separate terminal)
 *      pnpm --filter @imposter-word/web test:e2e
 */
import { test, expect, type Page, type BrowserContext } from '@playwright/test';

const NAMES = ['Host', 'Alice', 'Bob', 'Carol'];

async function joinRoom(page: Page, code: string, name: string) {
  await page.goto(`/r/${code}`);
  await page.getByPlaceholder(/name/i).fill(name);
  await page.getByRole('button', { name: /join/i }).click();
}

test('create room, 4 players join, start game, word reveal, clue phase', async ({ browser }) => {
  // Each player gets their own context (separate localStorage / cookies)
  const contexts: BrowserContext[] = await Promise.all(
    NAMES.map(() => browser.newContext()),
  );
  const pages: Page[] = await Promise.all(contexts.map((c) => c.newPage()));
  const [host, ...guests] = pages;

  // ── 1. Host creates a room ──────────────────────────────────────────────
  await host.goto('/');
  await host.getByPlaceholder(/name/i).fill(NAMES[0]);
  await host.getByRole('button', { name: /create/i }).click();

  // Wait for the lobby URL /r/<CODE>
  await host.waitForURL(/\/r\/[A-Z0-9]{6}/);
  const code = host.url().split('/r/')[1].split('?')[0];
  expect(code).toMatch(/^[A-Z0-9]{6}$/);

  // ── 2. Guests join ─────────────────────────────────────────────────────
  for (let i = 0; i < guests.length; i++) {
    await joinRoom(guests[i], code, NAMES[i + 1]);
  }

  // All pages (including host) should show the lobby
  for (const page of pages) {
    await expect(page.getByText(/players.*4/i)).toBeVisible({ timeout: 10_000 });
  }

  // ── 3. Host starts the game ────────────────────────────────────────────
  await host.getByRole('button', { name: /start game/i }).click();

  // ── 4. All players should reach the REVEAL screen ─────────────────────
  for (const page of pages) {
    await expect(page.getByText(/hold to reveal/i)).toBeVisible({ timeout: 15_000 });
  }

  // ── 5. All players tap Ready ───────────────────────────────────────────
  for (const page of pages) {
    await page.getByRole('button', { name: /ready/i }).click();
  }

  // ── 6. Clue phase should start ────────────────────────────────────────
  // At least one player should see the clue input or "X's turn" header
  const cluePhaseVisible = await Promise.any(
    pages.map((page) =>
      page.getByText(/turn/i).waitFor({ timeout: 20_000 }).then(() => true),
    ),
  );
  expect(cluePhaseVisible).toBe(true);

  // Cleanup
  await Promise.all(contexts.map((c) => c.close()));
});
