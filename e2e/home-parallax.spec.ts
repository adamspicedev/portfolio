import { expect, test } from '@playwright/test'
test('featured project stays readable at phone and desktop widths and opens its case study', async ({
  page,
}) => {
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const exhibit = page.locator('.exhibit')
    await expect(exhibit.getByRole('heading')).toHaveText('Rowberry')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
    await exhibit.focus()
    await expect(exhibit).toHaveCSS('outline-style', 'solid')
    await exhibit.press('Enter')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rowberry')
  }
})
