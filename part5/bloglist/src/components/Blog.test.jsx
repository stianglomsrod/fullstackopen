import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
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
