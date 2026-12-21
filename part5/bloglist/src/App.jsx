import { useState, useEffect } from 'react'
import { Routes, Route, useMatch, useNavigate, Navigate } from 'react-router-dom'
import Navigation from './components/Navigation'
import Blog from './components/Blog'
import BlogList from './components/BlogList'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const navigate = useNavigate()
  const match = useMatch('/blogs/:id')
  const [message, setMessage] = useState(null)
  const [blogs, setBlogs] = useState(null)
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
      navigate('/')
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
    navigate('/')
  }

  const handleError = (error, text) => {
    if (error.response?.status === 401) {
      logout()
      setMessage({ text: 'Please log in again', error: true })
    } else {
      setMessage({ text, error: true })
    }
  }

  const addBlog = async newBlog => {
    try {
      const blog = await blogService.create(newBlog, user.token)
      setBlogs(blogs.concat(blog))
      setFormVisible(false)
      setMessage({ text: `Added ${blog.title}` })
    } catch (error) {
      handleError(error, 'Could not add blog')
    }
  }

  const likeBlog = async blog => {
    const updatedBlog = {
      title: blog.title,
      author: blog.author,
      url: blog.url,
      likes: blog.likes + 1,
      user: blog.user?.id
    }

    try {
      const savedBlog = await blogService.update(blog.id, updatedBlog, user.token)
      setBlogs(blogs.map(b => b.id === blog.id ? savedBlog : b))
    } catch (error) {
      handleError(error, 'Could not like blog')
    }
  }

  const removeBlog = async blog => {
    if (!window.confirm(`Remove ${blog.title} by ${blog.author}?`)) {
      return
    }

    try {
      await blogService.remove(blog.id, user.token)
      setBlogs(blogs.filter(b => b.id !== blog.id))
      setMessage({ text: `Removed ${blog.title}` })
    } catch (error) {
      handleError(error, 'Could not remove blog')
    }
  }

  const blog = match && blogs?.find(b => b.id === match.params.id)

  return (
    <div>
      <Navigation user={user} logout={logout} />
      <Notification message={message} />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <LoginForm login={login} />} />
        <Route path="/" element={
          <>
            {user && (formVisible
              ? <BlogForm createBlog={addBlog} cancel={() => setFormVisible(false)} />
              : <button onClick={() => setFormVisible(true)}>Create new blog</button>
            )}
            {blogs && <BlogList blogs={blogs} />}
          </>
        } />
        <Route path="/blogs/:id" element={blogs &&
          <Blog blog={blog} user={user} likeBlog={likeBlog} removeBlog={removeBlog} />
        } />
      </Routes>
    </div>
  )
}

export default App
