import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import LoginForm from './components/LoginForm'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')
  const [user, setUser] = useState(() => {
    const savedUser = window.localStorage.getItem('blogUser')
    return savedUser ? JSON.parse(savedUser) : null
  })

  useEffect(() => {
    blogService.getAll().then(setBlogs)
  }, [])

  const login = async credentials => {
    try {
      const loggedUser = await loginService.login(credentials)
      window.localStorage.setItem('blogUser', JSON.stringify(loggedUser))
      setUser(loggedUser)
    } catch {
      window.alert('Invalid username or password')
    }
  }

  const logout = () => {
    window.localStorage.removeItem('blogUser')
    setUser(null)
  }

  const addBlog = async event => {
    event.preventDefault()

    try {
      const blog = await blogService.create({ title, author, url }, user.token)
      setBlogs(blogs.concat(blog))
      setTitle('')
      setAuthor('')
      setUrl('')
    } catch {
      window.alert('Could not add blog')
    }
  }

  if (!user) {
    return <LoginForm login={login} />
  }

  return (
    <div>
      <h2>Blogs</h2>
      <p>
        {user.name || user.username} logged in{' '}
        <button onClick={logout}>Log out</button>
      </p>
      <form onSubmit={addBlog}>
        <h2>Create new blog</h2>
        <div>
          <label htmlFor="title">Title</label>
          <input id="title" value={title} onChange={event => setTitle(event.target.value)} required />
        </div>
        <div>
          <label htmlFor="author">Author</label>
          <input id="author" value={author} onChange={event => setAuthor(event.target.value)} />
        </div>
        <div>
          <label htmlFor="url">URL</label>
          <input id="url" type="url" value={url} onChange={event => setUrl(event.target.value)} required />
        </div>
        <button type="submit">Create</button>
      </form>
      {blogs.map(blog =>
        <Blog key={blog.id} blog={blog} />
      )}
    </div>
  )
}

export default App
