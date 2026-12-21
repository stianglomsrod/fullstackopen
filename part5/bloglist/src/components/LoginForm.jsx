import { useState } from 'react'

const LoginForm = ({ login }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = event => {
    event.preventDefault()
    login({ username, password })
    setPassword('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Log in to application</h2>
      <div>
        <label htmlFor="username">Username</label>
        <input id="username" value={username} autoComplete="username"
          onChange={event => setUsername(event.target.value)} required />
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} autoComplete="current-password"
          onChange={event => setPassword(event.target.value)} required />
      </div>
      <button type="submit">Log in</button>
    </form>
  )
}

export default LoginForm
