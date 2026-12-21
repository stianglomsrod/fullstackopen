const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const { userExtractor, optionalUser } = require('../utils/middleware')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })
  response.json(blogs)
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  const { title, author, url, likes } = request.body || {}
  const user = request.user

  const blog = new Blog({ title, author, url, likes, user: user._id })
  const savedBlog = await blog.save()

  user.blogs.push(savedBlog._id)
  await user.save()

  await savedBlog.populate('user', { username: 1, name: 1 })
  response.status(201).json(savedBlog)
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const user = request.user

  const blog = await Blog.findById(request.params.id)
  if (!blog) {
    return response.status(404).json({ error: 'blog not found' })
  }

  if (!blog.user || blog.user.toString() !== user.id) {
    return response.status(403).json({ error: 'only the creator can delete this blog' })
  }

  await blog.deleteOne()
  user.blogs.pull(blog._id)
  await user.save()

  response.status(204).end()
})

blogsRouter.put('/:id', optionalUser, async (request, response) => {
  const blog = await Blog.findById(request.params.id)
  if (!blog) {
    return response.status(404).json({ error: 'blog not found' })
  }

  const { title, author, url, likes } = request.body || {}
  if (title !== undefined) blog.title = title
  if (author !== undefined) blog.author = author
  if (url !== undefined) blog.url = url
  if (likes !== undefined) blog.likes = likes

  const editsContent = blog.isModified('title') || blog.isModified('author') || blog.isModified('url')
  if (editsContent && !request.user) {
    return response.status(401).json({ error: 'login required to edit a blog' })
  }
  if (editsContent && (!blog.user || blog.user.toString() !== request.user.id)) {
    return response.status(403).json({ error: 'only the creator can edit this blog' })
  }

  const updatedBlog = await blog.save()
  await updatedBlog.populate('user', { username: 1, name: 1 })
  response.json(updatedBlog)
})

module.exports = blogsRouter
