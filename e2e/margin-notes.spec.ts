import { expect, test } from '@playwright/test'
test('stories and the studio fit a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 })
  for (const path of ['/blog', '/admin']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320)
  }
})
test('project editor has editable inputs and preserves keyboard focus at phone width', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 820 })
  await page.goto('http://127.0.0.1:4177')
  await page.getByRole('button', { name: 'New project' }).click()
  const title = page.getByLabel('Title', { exact: true })
  const save = page.getByRole('button', { name: 'Save draft' })
  await expect(save).toBeVisible()
  await title.focus()
  await expect(title).toHaveCSS('outline-style', 'solid')
  await title.fill('A new project')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  )
})

test('story editor keeps Markdown legible and previews it in the reading typeface', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('http://127.0.0.1:4177/story-editor')
  const body = page.getByRole('textbox', { name: 'Story body' })
  await expect(body).toHaveCSS('font-family', /Space Mono/)
  await body.fill('## Notes in the margin')
  await page.getByRole('button', { name: 'Preview', exact: true }).click()
  const preview = page.getByRole('heading', { name: 'Notes in the margin' })
  await expect(preview).toBeVisible()
  await expect(preview).toHaveCSS('font-family', /Space Grotesk/)
  await page.getByRole('button', { name: 'Keep writing' }).click()
  await expect(body).toHaveValue('## Notes in the margin')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  )
})

test('story editor previews the published cover and preserves a replacement cover', async ({
  page,
}) => {
  await page.goto('http://127.0.0.1:4177/story-editor')
  const cover = page.getByLabel('Cover image URL')
  const original = '/images/stories/graphite/power.webp'
  const replacement = '/sketch/sketch-postgres.svg'
  await cover.fill(original)
  const thumbnail = page.locator('.cms-cover-preview')
  await expect(thumbnail).toHaveAttribute('src', original)
  await page.getByRole('button', { name: 'Preview', exact: true }).click()
  const previewImage = page.locator('.cms-preview img')
  await expect(previewImage).toHaveAttribute('src', original)
  await expect
    .poll(() =>
      previewImage.evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0)
  await expect(cover).toHaveValue(original)
  await cover.fill(replacement)
  await expect(thumbnail).toHaveAttribute('src', replacement)
  await expect(previewImage).toHaveAttribute('src', replacement)
  await expect(cover).toHaveValue(replacement)
})
