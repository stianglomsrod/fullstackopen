import { useState } from 'react'
import { Form, Button } from '../styles'

const LoginForm = ({ login }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = event => {
    event.preventDefault()
    login({ username, password })
    setPassword('')
  }

  return (
    <Form onSubmit={handleSubmit}>
      <h2>Log in</h2>
      <div>
        <label htmlFor="username">Username</label>
        <input
          id="username"
          value={username}
          autoComplete="username"
          onChange={event => setUsername(event.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          autoComplete="current-password"
          onChange={event => setPassword(event.target.value)}
          required
        />
      </div>
      <Button type="submit">Log in</Button>
    </Form>
  )
}

export default LoginForm
