import { Link } from 'react-router-dom'

const Navigation = ({ user, logout }) => (
  <nav>
    <Link to="/">Blogs</Link>{' '}
    {user
      ? (
        <>
          <Link to="/create">Create new blog</Link>{' '}
          <span>{user.name || user.username} logged in</span>{' '}
          <button onClick={logout}>Log out</button>
        </>
      )
      : <Link to="/login">Log in</Link>
    }
  </nav>
)

export default Navigation
