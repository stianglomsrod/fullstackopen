const blogsRouter = require('express').Router()
const Blog = require('../models/blog')

blogsRouter.get('/', (request, response) => {
  return Blog.find({}).then(blogs => {
    response.json(blogs)
  })
})

blogsRouter.post('/', (request, response) => {
  const { title, author, url, likes } = request.body
  const blog = new Blog({ title, author, url, likes })

  return blog.save().then(savedBlog => {
    response.status(201).json(savedBlog)
  })
})

module.exports = blogsRouter
