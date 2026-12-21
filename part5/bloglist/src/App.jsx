import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [message, setMessage] = useState(null)
  const [blogs, setBlogs] = useState([])
  const [formVisible, setFormVisible] = useState(false)
  const [user, setUser] = useState(() => {
    const savedUser = window.localStorage.getItem('blogUser')
    return savedUser ? JSON.parse(savedUser) : null
  })

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 4000)
      return () => clearTimeout(timer)
    }
  }, [message])

  useEffect(() => {
    blogService.getAll()
      .then(setBlogs)
      .catch(() => setMessage({ text: 'Could not load blogs', error: true }))
  }, [])

  const login = async credentials => {
    try {
      const loggedUser = await loginService.login(credentials)
      window.localStorage.setItem('blogUser', JSON.stringify(loggedUser))
      setUser(loggedUser)
      setMessage({ text: 'Logged in' })
    } catch (error) {
      const text = error.response?.status === 401 ? 'Invalid username or password' : 'Could not log in'
      setMessage({ text, error: true })
    }
  }

  const logout = () => {
    window.localStorage.removeItem('blogUser')
    setUser(null)
    setFormVisible(false)
    setMessage(null)
  }

  const addBlog = async newBlog => {
    try {
      const blog = await blogService.create(newBlog, user.token)
      setBlogs(blogs.concat(blog))
      setFormVisible(false)
      setMessage({ text: `Added ${blog.title}` })
    } catch (error) {
      if (error.response?.status === 401) {
        logout()
      }
      setMessage({ text: error.response?.data.error || 'Could not add blog', error: true })
    }
  }

  if (!user) {
    return (
      <div>
        <Notification message={message} />
        <LoginForm login={login} />
      </div>
    )
  }

  return (
    <div>
      <Notification message={message} />
      <h2>Blogs</h2>
      <p>
        {user.name || user.username} logged in{' '}
        <button onClick={logout}>Log out</button>
      </p>
      {formVisible
        ? <BlogForm createBlog={addBlog} cancel={() => setFormVisible(false)} />
        : <button onClick={() => setFormVisible(true)}>Create new blog</button>
      }
      {blogs.map(blog =>
        <Blog key={blog.id} blog={blog} />
      )}
    </div>
  )
}

export default App
