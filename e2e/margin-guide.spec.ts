import { expect, test } from '@playwright/test'

test('the old Margin guide redirects permanently to the product site', async ({
  request,
}) => {
  const response = await request.get('/margin', { maxRedirects: 0 })
  expect(response.status()).toBe(308)
  expect(response.headers().location).toBe('https://margin.spicey.dev/')

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  expect(await sitemap.text()).not.toContain('/margin</loc>')
})
