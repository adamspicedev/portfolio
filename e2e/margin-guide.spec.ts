import { expect, test } from '@playwright/test'

test('Margin explains the planned purchase and supports existing users', async ({
  page,
}) => {
  await page.goto('/margin')
  const main = page.getByRole('main')
  await expect(
    main.getByRole('heading', { name: 'Margin', exact: true }),
  ).toBeVisible()
  await expect(main.getByText(/planned one-time price/)).toContainText('NZ$5')
  await expect(main).toContainText('isn’t available to buy yet')
  await expect(
    main.locator('a[href*="github.com/adamspicedev/margin"]'),
  ).toHaveCount(0)
  await expect(main.getByRole('img')).toHaveJSProperty('naturalWidth', 2320)
  await main.getByRole('link', { name: 'Read the guide' }).click()
  await expect(page).toHaveURL(/#availability$/)
  await main.getByRole('link', { name: 'Review a large change' }).click()
  await expect(page).toHaveURL(/#drafts$/)
  await expect(
    main.getByRole('link', { name: 'Contact Adam' }),
  ).toHaveAttribute('href', '/#contact')
  await page.setViewportSize({ width: 375, height: 800 })
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375)
})
