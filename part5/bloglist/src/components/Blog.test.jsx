import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

const blog = {
  title: 'Testing React',
  author: 'Ada Example',
  url: 'https://example.org/react',
  likes: 7,
  user: { username: 'grace', name: 'Grace Example' }
}

test('shows title and author but hides the URL and likes by default', () => {
  render(<Blog blog={blog} />)

  expect(screen.getByText('Testing React Ada Example')).toBeVisible()
  expect(screen.queryByText(blog.url)).not.toBeInTheDocument()
  expect(screen.queryByText('Likes: 7')).not.toBeInTheDocument()
})

test('shows URL and likes after clicking view', async () => {
  const user = userEvent.setup()
  render(<Blog blog={blog} />)
  await user.click(screen.getByRole('button', { name: 'View' }))

  expect(screen.getByText(blog.url)).toBeVisible()
  expect(screen.getByText('Likes: 7')).toBeVisible()
})

test('calls the like handler twice for two clicks', async () => {
  const user = userEvent.setup()
  const likeBlog = vi.fn()
  render(<Blog blog={blog} likeBlog={likeBlog} />)

  await user.click(screen.getByRole('button', { name: 'View' }))
  const button = screen.getByRole('button', { name: 'Like' })
  await user.click(button)
  await user.click(button)

  expect(likeBlog).toHaveBeenCalledTimes(2)
})
