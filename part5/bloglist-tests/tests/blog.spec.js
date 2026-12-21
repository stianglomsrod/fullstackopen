const { test, expect, beforeEach, describe } = require('@playwright/test')
const { login } = require('./helper')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset', { failOnStatusCode: true })
    await request.post('/api/users', {
      data: { username: 'ada', name: 'Ada Example', password: 'test-password' },
      failOnStatusCode: true
    })
    await page.goto('/')
  })

  test('the login form is shown', async ({ page }) => {
    await expect(page.getByLabel('Username')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await login(page, 'ada', 'test-password')
      await expect(page.getByText('Ada Example logged in')).toBeVisible()
      await page.reload()
      await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await login(page, 'ada', 'wrong')
      await expect(page.getByRole('alert')).toHaveText('Invalid username or password')
      await expect(page.getByRole('button', { name: 'Log out' })).toHaveCount(0)
    })
  })
})
