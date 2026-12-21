const loginRouter = require('express').Router()
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/user')
const config = require('../utils/config')

loginRouter.post('/', async (request, response) => {
  const { username, password } = request.body || {}

  if (typeof username !== 'string' || typeof password !== 'string') {
    return response.status(400).json({ error: 'username and password required' })
  }

  const user = await User.findOne({ username: username.trim() })
  const passwordCorrect = user && Buffer.byteLength(password) <= 72
    && await bcrypt.compare(password, user.passwordHash)

  if (!passwordCorrect) {
    return response.status(401).json({ error: 'invalid username or password' })
  }

  const userForToken = { username: user.username, id: user.id }
  const token = jwt.sign(userForToken, config.SECRET, { expiresIn: '1h' })

  response.json({ token, username: user.username, name: user.name })
})

module.exports = loginRouter
