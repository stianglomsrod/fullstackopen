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

test('guests see the blog and its likes without any buttons', () => {
  render(<Blog blog={blog} />)

  expect(screen.getByText(blog.title)).toBeVisible()
  expect(screen.getByText(blog.author)).toBeVisible()
  expect(screen.getByRole('link', { name: blog.url })).toHaveAttribute('href', blog.url)
  expect(screen.getByText('Likes: 7')).toBeVisible()
  expect(screen.getByText('Added by Grace Example')).toBeVisible()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

test('another user only sees the like button', () => {
  render(<Blog blog={blog} user={{ username: 'ada' }} />)

  expect(screen.getByRole('button')).toHaveTextContent('Like')
  expect(screen.queryByRole('button', { name: 'Remove' })).not.toBeInTheDocument()
})

test('the creator can like and remove the blog', () => {
  render(<Blog blog={blog} user={blog.user} />)

  expect(screen.getByRole('button', { name: 'Like' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Remove' })).toBeVisible()
})

test('calls the like handler twice for two clicks', async () => {
  const user = userEvent.setup()
  const likeBlog = vi.fn()
  render(<Blog blog={blog} user={blog.user} likeBlog={likeBlog} />)

  const button = screen.getByRole('button', { name: 'Like' })
  await user.click(button)
  await user.click(button)

  expect(likeBlog).toHaveBeenCalledTimes(2)
})
