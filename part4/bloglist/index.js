require('dotenv').config({ quiet: true })
const express = require('express')
const mongoose = require('mongoose')

const app = express()
app.use(express.json())

const blogSchema = new mongoose.Schema({
  title: String,
  author: String,
  url: String,
  likes: Number,
})

const Blog = mongoose.model('Blog', blogSchema)

mongoose.connect(process.env.MONGODB_URI)

app.get('/api/blogs', (request, response) => {
  Blog.find({}).then(blogs => {
    response.json(blogs)
  })
})

app.post('/api/blogs', (request, response) => {
  const { title, author, url, likes } = request.body
  const blog = new Blog({ title, author, url, likes })

  blog.save().then(savedBlog => {
    response.status(201).json(savedBlog)
  })
})

const PORT = process.env.PORT || 3003
app.listen(PORT, '127.0.0.1', () => {
  console.log(`Server running on port ${PORT}`)
})
