const jwt = require('jsonwebtoken')
const config = require('./config')
const logger = require('./logger')
const User = require('../models/user')

const requestLogger = (request, response, next) => {
  logger.info(request.method, request.path)
  next()
}

const tokenExtractor = (request, response, next) => {
  const authorization = request.get('authorization')
  if (authorization && authorization.startsWith('Bearer ')) {
    request.token = authorization.slice(7)
  }
  next()
}

const userExtractor = async (request, response, next) => {
  const decodedToken = jwt.verify(request.token, config.SECRET, { algorithms: ['HS256'] })
  const user = await User.findById(decodedToken.id)
  if (!user) {
    return response.status(401).json({ error: 'invalid token' })
  }

  request.user = user
  next()
}

const optionalUser = (request, response, next) => {
  if (!request.token) {
    return next()
  }
  return userExtractor(request, response, next)
}

const unknownEndpoint = (request, response) => {
  response.status(404).json({ error: 'unknown endpoint' })
}

const errorHandler = (error, request, response, next) => {
  if (response.headersSent) {
    return next(error)
  }

  if (error.name === 'JsonWebTokenError') {
    return response.status(401).json({ error: 'token missing or invalid' })
  }

  if (error.name === 'TokenExpiredError') {
    return response.status(401).json({ error: 'token expired' })
  }

  if (error.name === 'MongoServerError' && error.code === 11000) {
    return response.status(400).json({ error: 'username must be unique' })
  }

  if (error.name === 'CastError') {
    return response.status(400).json({ error: 'invalid id or field value' })
  }

  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'invalid JSON' })
  }

  logger.error(error.name)
  response.status(error.status || 500).json({ error: 'request failed' })
}

module.exports = {
  requestLogger,
  tokenExtractor,
  userExtractor,
  optionalUser,
  unknownEndpoint,
  errorHandler,
}
