import { expect, test } from '@playwright/test'

const TEST_EMAIL = process.env.E2E_TEST_EMAIL || 'e2e@subpulse.test'
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD || 'TestPass123!'

const SEEDED_ACTIVE_SUB = 'Vercel Pro (E2E Seed)'
const SEEDED_PAUSED_SUB = 'Notion Plus (E2E Seed)'

function futureISODate(daysAhead: number): string {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + daysAhead)
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

test('SubPulse full CRUD lifecycle persists across reloads', async ({ page }) => {
  const entryName = `E2E Linear Workspace ${Date.now()}`

  // 1. Sign in with the seeded test account
  await page.goto('/')
  await expect(page).toHaveURL(/\/login$/)

  await page.getByLabel('Work Email').fill(TEST_EMAIL)
  await page.getByLabel('Password', { exact: true }).fill(TEST_PASSWORD)
  await page.locator('form').getByRole('button', { name: 'Sign In' }).click()

  await expect(page).toHaveURL(/\/$/)

  // 2. Confirm seeded subscriptions appear on the main ledger
  await expect(
    page.locator('article').filter({ hasText: SEEDED_ACTIVE_SUB }),
  ).toBeVisible()
  await expect(
    page.locator('article').filter({ hasText: SEEDED_PAUSED_SUB }),
  ).toBeVisible()

  // 3. Create a new subscription and confirm persistence after page.reload()
  await page.getByRole('link', { name: 'Add Entry' }).first().click()
  await expect(page).toHaveURL(/\/add$/)

  await page.locator('#sub-name').fill(entryName)
  await page.locator('#sub-cost').fill('1200')
  await page.getByRole('radio', { name: 'monthly' }).click()
  await page.locator('#sub-category').selectOption('Productivity')
  await page.locator('#sub-renewal-date').fill(futureISODate(20))
  await page
    .locator('#sub-description')
    .fill('Automated Playwright E2E persistence check')

  await page.getByRole('button', { name: 'Record Entry' }).click()
  await expect(page.getByText('Entry recorded in ledger')).toBeVisible()

  await page.getByRole('link', { name: 'View Ledger →' }).click()
  await expect(page).toHaveURL(/\/$/)

  // Intentional temporary failure for Module 04 CI report demonstration
  const createdCard = page
    .locator('article')
    .filter({ hasText: 'Non-Existent Subscription Name (CI Failure Demo)' })
  await expect(createdCard).toBeVisible()
  await expect(createdCard).toContainText('Active')

  await page.reload()
  const reloadedCreatedCard = page
    .locator('article')
    .filter({ hasText: entryName })
  await expect(reloadedCreatedCard).toBeVisible()
  await expect(reloadedCreatedCard).toContainText('Active')

  // 4. Toggle pause/resume on the created subscription and confirm persistence after reload
  await reloadedCreatedCard.getByRole('button', { name: 'Pause' }).click()
  await expect(reloadedCreatedCard).toContainText('Paused')
  await expect(
    reloadedCreatedCard.getByRole('button', { name: 'Resume' }),
  ).toBeVisible()

  await page.reload()
  const pausedCard = page.locator('article').filter({ hasText: entryName })
  await expect(pausedCard).toBeVisible()
  await expect(pausedCard).toContainText('Paused')
  await expect(pausedCard.getByRole('button', { name: 'Resume' })).toBeVisible()

  // 5. Delete the created subscription and confirm it stays removed after reload
  await pausedCard
    .getByRole('button', { name: `Delete ${entryName}` })
    .click()
  await expect(
    page.locator('article').filter({ hasText: entryName }),
  ).toHaveCount(0)

  await page.reload()
  await expect(
    page.locator('article').filter({ hasText: entryName }),
  ).toHaveCount(0)
  await expect(
    page.locator('article').filter({ hasText: SEEDED_ACTIVE_SUB }),
  ).toBeVisible()
})
