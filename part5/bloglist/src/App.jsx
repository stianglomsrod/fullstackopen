import { useState, useEffect } from 'react'
import { Routes, Route, useMatch, useNavigate, Navigate } from 'react-router-dom'
import { Page } from './styles'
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
  const [loadError, setLoadError] = useState(false)
  const [message, setMessage] = useState(null)
  const [blogs, setBlogs] = useState(null)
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
      .catch(() => setLoadError(true))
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
      navigate('/')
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
      navigate('/')
      setMessage({ text: `Removed ${blog.title}` })
    } catch (error) {
      handleError(error, 'Could not remove blog')
    }
  }

  if (loadError) {
    return (
      <Page>
        <Notification message={{ text: 'Could not load blogs', error: true }} />
        <button onClick={() => window.location.reload()}>Try again</button>
      </Page>
    )
  }

  if (!blogs) {
    return <Page>Loading blogs...</Page>
  }

  const blog = match && blogs.find(b => b.id === match.params.id)

  return (
    <Page>
      <Navigation user={user} logout={logout} />
      <Notification message={message} />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <LoginForm login={login} />} />
        <Route path="/" element={<BlogList blogs={blogs} />} />
        <Route path="/create" element={user
          ? <BlogForm createBlog={addBlog} cancel={() => navigate('/')} />
          : <Navigate to="/login" replace />
        } />
        <Route path="/blogs/:id" element={
          <Blog blog={blog} user={user} likeBlog={likeBlog} removeBlog={removeBlog} />
        } />
      </Routes>
    </Page>
  )
}

export default App
