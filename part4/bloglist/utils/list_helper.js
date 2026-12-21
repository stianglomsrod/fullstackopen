const dummy = (_blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  return blogs.reduce((favorite, blog) => {
    return blog.likes > favorite.likes ? blog : favorite
  })
}

const authorStats = (blogs) => {
  const authors = []

  for (const blog of blogs) {
    const author = authors.find(item => item.author === blog.author)
    if (author) {
      author.blogs += 1
    } else {
      authors.push({ author: blog.author, blogs: 1 })
    }
  }

  return authors
}

const mostBlogs = (blogs) => {
  const authors = authorStats(blogs)
  authors.sort((a, b) => b.blogs - a.blogs)
  return authors[0] || null
}

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs }
