import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import LoginForm from './components/LoginForm'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)

  useEffect(() => {
    blogService.getAll().then(setBlogs)
  }, [])

  const login = async credentials => {
    try {
      const loggedUser = await loginService.login(credentials)
      setUser(loggedUser)
    } catch {
      window.alert('Invalid username or password')
    }
  }

  if (!user) {
    return <LoginForm login={login} />
  }

  return (
    <div>
      <h2>Blogs</h2>
      <p>{user.name || user.username} logged in</p>
      {blogs.map(blog =>
        <Blog key={blog.id} blog={blog} />
      )}
    </div>
  )
}

export default App
