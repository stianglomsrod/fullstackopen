const { test, expect, beforeEach, describe } = require('@playwright/test')
const { login, createBlog } = require('./helper')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset', { failOnStatusCode: true })
    await request.post('/api/users', {
      data: { username: 'ada', name: 'Ada Example', password: 'test-password' },
      failOnStatusCode: true
    })
    await page.goto('/')
  })

  test('guests see the list and can open the login form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Blogs' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Create new blog' })).toHaveCount(0)
    await page.getByRole('link', { name: 'Log in' }).click()
    await expect(page).toHaveURL('/login')
    await expect(page.getByLabel('Username')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await login(page, 'ada', 'test-password')
      await expect(page.getByText('Ada Example logged in')).toBeVisible()
      await expect(page).toHaveURL('/')
      await page.reload()
      await page.getByRole('button', { name: 'Log out' }).click()
      await expect(page).toHaveURL('/')
      await page.reload()
      await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await login(page, 'ada', 'wrong')
      await expect(page.getByRole('alert')).toHaveText('Invalid username or password')
      await expect(page).toHaveURL('/login')
      await expect(page.getByRole('button', { name: 'Log out' })).toHaveCount(0)
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await login(page, 'ada', 'test-password')
      await createBlog(page, 'Testing React')
    })

    test('the new blog is in the list', async ({ page }) => {
      await expect(page).toHaveURL('/')
      await expect(page.getByRole('listitem')).toContainText('Testing React')
      await expect(page.getByRole('alert')).toHaveText('Added Testing React')
    })

    describe('On the blog page', () => {
      beforeEach(async ({ page }) => {
        await page.getByRole('link', { name: 'Testing React' }).click()
        await expect(page.getByRole('heading', { name: 'Testing React' })).toBeVisible()
      })

      test('a like is saved', async ({ page }) => {
        await page.getByRole('button', { name: 'Like' }).click()
        await expect(page.getByText('Likes: 1')).toBeVisible()
        await expect(page.getByText('Added by Ada Example')).toBeVisible()
        await page.reload()
        await expect(page.getByText('Likes: 1')).toBeVisible()
      })

      test('the creator can remove the blog', async ({ page }) => {
        page.once('dialog', dialog => dialog.accept())
        await page.getByRole('button', { name: 'Remove' }).click()
        await expect(page).toHaveURL('/')
        await expect(page.getByRole('alert')).toHaveText('Removed Testing React')
        await expect(page.getByRole('link', { name: 'Testing React' })).toHaveCount(0)
      })

      test('a guest can read the blog without editing it', async ({ page }) => {
        await page.getByRole('button', { name: 'Log out' }).click()
        await page.getByRole('link', { name: 'Testing React' }).click()
        await expect(page.getByText('Likes: 0')).toBeVisible()
        await expect(page.getByRole('article').getByRole('button')).toHaveCount(0)
      })

      test('a different user can like but not remove the blog', async ({ page, request }) => {
        await expect(page.getByRole('button', { name: 'Remove' })).toBeVisible()
        await page.getByRole('button', { name: 'Log out' }).click()
        await request.post('/api/users', {
          data: { username: 'grace', name: 'Grace Example', password: 'other-password' },
          failOnStatusCode: true
        })
        await login(page, 'grace', 'other-password')
        await page.getByRole('link', { name: 'Testing React' }).click()
        await page.getByRole('button', { name: 'Like' }).click()
        await expect(page.getByText('Likes: 1')).toBeVisible()
        await expect(page.getByRole('button', { name: 'Remove' })).toHaveCount(0)
      })
    })
  })
})
