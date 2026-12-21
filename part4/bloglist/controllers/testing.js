const testingRouter = require('express').Router()
const mongoose = require('mongoose')
const Blog = require('../models/blog')
const User = require('../models/user')

testingRouter.post('/reset', async (request, response) => {
  if (mongoose.connection.name !== 'bloglist_e2e' ||
      process.env.TEST_MONGODB_URI === process.env.MONGODB_URI) {
    return response.status(403).end()
  }

  await Blog.deleteMany({})
  await User.deleteMany({})
  response.status(204).end()
})

module.exports = testingRouter
