import { useState } from 'react'
import { Form, Button } from '../styles'

const BlogForm = ({ createBlog, cancel }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = event => {
    event.preventDefault()
    createBlog({ title, author, url })
  }

  return (
    <Form onSubmit={handleSubmit}>
      <h2>Create new blog</h2>
      <div>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          value={title}
          onChange={event => setTitle(event.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="author">Author</label>
        <input
          id="author"
          value={author}
          onChange={event => setAuthor(event.target.value)}
        />
      </div>
      <div>
        <label htmlFor="url">URL</label>
        <input
          id="url"
          type="url"
          value={url}
          onChange={event => setUrl(event.target.value)}
          required
        />
      </div>
      <Button type="submit">Create</Button>
      <button type="button" onClick={cancel}>Cancel</button>
    </Form>
  )
}

export default BlogForm
