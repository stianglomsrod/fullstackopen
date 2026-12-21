const mongoose = require('mongoose')
const Blog = require('../models/blog')
const User = require('../models/user')

const initialUser = {
  username: 'ada',
  name: 'Ada Example',
  password: 'test-password',
}

const initialBlogs = [
  { title: 'React components', author: 'Ada', url: 'https://example.org/react', likes: 4 },
  { title: 'Testing APIs', author: 'Grace', url: 'https://example.org/tests', likes: 8 },
]

const resetDatabase = async () => {
  await mongoose.connection.asPromise()
  if (process.env.NODE_ENV !== 'test' || mongoose.connection.name !== 'bloglist_test') {
    throw new Error('Tests need the bloglist_test database')
  }

  if (process.env.TEST_MONGODB_URI === process.env.MONGODB_URI) {
    throw new Error('Use a separate database for tests')
  }

  await Blog.deleteMany({})
  await User.deleteMany({})
  await User.init()
}

const blogsInDb = async () => {
  const blogs = await Blog.find({})
  return blogs.map(blog => blog.toJSON())
}

module.exports = { initialUser, initialBlogs, resetDatabase, blogsInDb }
