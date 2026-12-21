import { Link } from 'react-router-dom'
import styled from 'styled-components'

const Menu = styled.nav`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
  padding: 20px 0;
  border-bottom: 2px solid #155d4b;

  a:first-child {
    margin-right: auto;
    font: bold 1.6rem Georgia, serif;
    text-decoration: none;
  }

  span {
    color: #50655e;
    font-size: 0.9rem;
  }

  button {
    background: none;
    color: #155d4b;
    border: 1px solid;
    border-radius: 5px;
    font: inherit;
    padding: 6px 12px;
    cursor: pointer;
  }

  button:hover {
    background: #e2eee9;
  }
`

const Navigation = ({ user, logout }) => (
  <Menu>
    <Link to="/">Blog list</Link>
    {user
      ? (
        <>
          <Link to="/create">Create new blog</Link>
          <span>{user.name || user.username} logged in</span>
          <button onClick={logout}>Log out</button>
        </>
      )
      : <Link to="/login">Log in</Link>
    }
  </Menu>
)

export default Navigation
