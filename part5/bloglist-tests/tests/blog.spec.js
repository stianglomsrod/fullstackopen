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

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await login(page, 'ada', 'test-password')
    })

    test('a new blog is added to the list', async ({ page }) => {
      await createBlog(page, 'Testing React')
      await expect(page.getByRole('article')).toContainText('Testing React Grace Example')
      await expect(page.getByLabel('Title')).toHaveCount(0)
    })

    describe('With a blog', () => {
      beforeEach(async ({ page }) => {
        await createBlog(page, 'Testing React')
        await page.getByRole('button', { name: 'View' }).click()
      })

      test('a blog can be liked', async ({ page }) => {
        await page.getByRole('button', { name: 'Like' }).click()
        await expect(page.getByText('Likes: 1')).toBeVisible()
        await expect(page.getByText('Added by Ada Example')).toBeVisible()
      })

      test('the creator can remove the blog', async ({ page }) => {
        page.once('dialog', dialog => dialog.accept())
        await page.getByRole('button', { name: 'Remove' }).click()
        await expect(page.getByRole('article')).toHaveCount(0)
        await expect(page.getByRole('alert')).toHaveText('Removed Testing React')
      })

      test('only the creator sees the remove button', async ({ page, request }) => {
        await expect(page.getByRole('button', { name: 'Remove' })).toBeVisible()
        await page.getByRole('button', { name: 'Log out' }).click()
        await request.post('/api/users', {
          data: { username: 'grace', name: 'Grace Example', password: 'other-password' },
          failOnStatusCode: true
        })
        await login(page, 'grace', 'other-password')
        await page.getByRole('button', { name: 'View' }).click()
        await expect(page.getByText('Added by Ada Example')).toBeVisible()
        await expect(page.getByRole('button', { name: 'Remove' })).toHaveCount(0)
      })
    })

    test('blogs with more likes come first', async ({ page }) => {
      await createBlog(page, 'First post')
      await createBlog(page, 'Second post')
      await createBlog(page, 'Third post')

      const blogs = page.getByRole('article')
      const second = blogs.filter({ hasText: 'Second post' })
      const third = blogs.filter({ hasText: 'Third post' })
      await second.getByRole('button', { name: 'View' }).click()
      await second.getByRole('button', { name: 'Like' }).click()
      await expect(second).toContainText('Likes: 1')
      await third.getByRole('button', { name: 'View' }).click()
      await third.getByRole('button', { name: 'Like' }).click()
      await expect(third).toContainText('Likes: 1')
      await third.getByRole('button', { name: 'Like' }).click()
      await expect(third).toContainText('Likes: 2')

      await expect(blogs).toContainText(['Third post', 'Second post', 'First post'])
    })
  })
})
