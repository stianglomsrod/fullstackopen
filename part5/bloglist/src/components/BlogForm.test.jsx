import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('submits the title, author and URL of the new blog', async () => {
  const user = userEvent.setup()
  const createBlog = vi.fn()
  render(<BlogForm createBlog={createBlog} />)

  await user.type(screen.getByLabelText('Title'), 'Testing React')
  await user.type(screen.getByLabelText('Author'), 'Ada Example')
  await user.type(screen.getByLabelText('URL'), 'https://example.org/react')
  await user.click(screen.getByRole('button', { name: 'Create' }))

  expect(createBlog).toHaveBeenCalledTimes(1)
  expect(createBlog).toHaveBeenCalledWith({
    title: 'Testing React',
    author: 'Ada Example',
    url: 'https://example.org/react'
  })
})
