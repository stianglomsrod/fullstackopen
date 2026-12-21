const { test, describe, beforeEach, after } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)
let owner
let token

const login = async (user) => {
  const { username, password } = user
  const response = await api.post('/api/login').send({ username, password }).expect(200)
  return response.body.token
}

const addSecondUser = async () => {
  const user = { username: 'grace', name: 'Grace', password: 'another-password' }
  await api.post('/api/users').send(user).expect(201)
  return login(user)
}

beforeEach(async () => {
  await helper.resetDatabase()
  const response = await api.post('/api/users').send(helper.initialUser).expect(201)
  owner = await User.findById(response.body.id)
  token = await login(helper.initialUser)

  const blogs = helper.initialBlogs.map(blog => ({ ...blog, user: owner._id }))
  const saved = await Blog.insertMany(blogs)
  owner.blogs = saved.map(blog => blog._id)
  await owner.save()
})

describe('GET /api/blogs', () => {
  test('returns all blogs as JSON', async () => {
    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('includes the creator without the password hash', async () => {
    const response = await api.get('/api/blogs').expect(200)
    const user = response.body[0].user
    assert.deepStrictEqual(user, { id: owner.id, username: owner.username, name: owner.name })
  })

  test('uses id instead of the MongoDB _id', async () => {
    const response = await api.get('/api/blogs').expect(200)
    for (const blog of response.body) {
      assert.strictEqual(typeof blog.id, 'string')
      assert.strictEqual(blog._id, undefined)
    }
  })
})

describe('POST /api/blogs', () => {
  const newBlog = {
    title: 'Express routes',
    author: 'Lin',
    url: 'https://example.org/express',
    likes: 2,
  }

  test('saves a new blog', async () => {
    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const blogs = await helper.blogsInDb()
    assert.strictEqual(blogs.length, helper.initialBlogs.length + 1)
    const savedBlog = blogs.find(blog => blog.id === response.body.id)
    assert.strictEqual(savedBlog.title, newBlog.title)
    assert.strictEqual(savedBlog.url, newBlog.url)
    assert.strictEqual(savedBlog.likes, newBlog.likes)
    assert.strictEqual(savedBlog.user.toString(), owner.id)
  })

  test('rejects a new blog without a token', async () => {
    const response = await api.post('/api/blogs').send(newBlog).expect(401)

    assert.ok(response.body.error)
    assert.strictEqual(await Blog.countDocuments(), helper.initialBlogs.length)
  })

  test('uses the logged-in user even if the body names another owner', async () => {
    const otherToken = await addSecondUser()
    const response = await api.post('/api/blogs')
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ ...newBlog, user: owner.id })
      .expect(201)

    assert.strictEqual(response.body.user.username, 'grace')
    const saved = await Blog.findById(response.body.id)
    assert.strictEqual(saved.user.toString(), response.body.user.id)
  })

  test('rejects an invalid token', async () => {
    await api.post('/api/blogs')
      .set('Authorization', 'Bearer invalid')
      .send(newBlog)
      .expect(401)

    assert.strictEqual(await Blog.countDocuments(), helper.initialBlogs.length)
  })

  test('also shows the new blog in the user list', async () => {
    const created = await api.post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog).expect(201)
    const response = await api.get('/api/users').expect(200)
    const blogs = response.body[0].blogs
    assert.ok(blogs.some(blog => blog.id === created.body.id && blog.title === newBlog.title))
  })

  test('defaults to zero likes when likes are missing', async () => {
    const blog = { ...newBlog }
    delete blog.likes

    const response = await api.post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(blog).expect(201)
    assert.strictEqual(response.body.likes, 0)
  })

  test('rejects a blog without a title', async () => {
    const blog = { ...newBlog }
    delete blog.title

    await api.post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(blog).expect(400)
    assert.strictEqual(await Blog.countDocuments(), helper.initialBlogs.length)
  })

  test('rejects a blog without a url', async () => {
    const blog = { ...newBlog }
    delete blog.url

    await api.post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(blog).expect(400)
    assert.strictEqual(await Blog.countDocuments(), helper.initialBlogs.length)
  })
})

describe('DELETE /api/blogs/:id', () => {
  test('removes the selected blog', async () => {
    const [blog] = await helper.blogsInDb()

    await api.delete(`/api/blogs/${blog.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogs = await helper.blogsInDb()
    assert.strictEqual(blogs.length, helper.initialBlogs.length - 1)
    assert.ok(!blogs.some(item => item.id === blog.id))
    const user = await User.findById(owner.id)
    assert.strictEqual(user.blogs.length, blogs.length)
  })

  test('rejects deletion without a token', async () => {
    const [blog] = await helper.blogsInDb()

    await api.delete(`/api/blogs/${blog.id}`).expect(401)
    assert.ok(await Blog.findById(blog.id))
  })

  test('another user cannot delete the blog', async () => {
    const [blog] = await helper.blogsInDb()
    const otherToken = await addSecondUser()

    await api.delete(`/api/blogs/${blog.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(403)

    assert.ok(await Blog.findById(blog.id))
  })

  test('returns 404 for a blog that does not exist', async () => {
    const id = new mongoose.Types.ObjectId()
    await api.delete(`/api/blogs/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404)
  })

  test('returns 400 for a malformed id', async () => {
    await api.delete('/api/blogs/invalid')
      .set('Authorization', `Bearer ${token}`)
      .expect(400)
  })
})

describe('PUT /api/blogs/:id', () => {
  test('rejects likes without a token', async () => {
    const [blog] = await helper.blogsInDb()
    await api.put(`/api/blogs/${blog.id}`).send({ likes: blog.likes + 1 }).expect(401)
    const unchanged = await Blog.findById(blog.id)
    assert.strictEqual(unchanged.likes, blog.likes)
  })

  test('returns the creator details after a like', async () => {
    const [blog] = await helper.blogsInDb()
    const otherToken = await addSecondUser()
    const response = await api.put(`/api/blogs/${blog.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ ...blog, user: owner.id, likes: blog.likes + 1 })
      .expect(200)

    assert.deepStrictEqual(response.body.user, {
      id: owner.id,
      username: owner.username,
      name: owner.name,
    })
  })

  test('changes likes without losing the other fields', async () => {
    const [blog] = await helper.blogsInDb()
    const likes = blog.likes + 1

    await api.put(`/api/blogs/${blog.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ likes }).expect(200)

    const updatedBlog = await Blog.findById(blog.id)
    assert.deepStrictEqual(updatedBlog.toJSON(), { ...blog, likes })
  })

  test('rejects an empty title', async () => {
    const [blog] = await helper.blogsInDb()
    await api.put(`/api/blogs/${blog.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: '' })
      .expect(400)
    const unchanged = await Blog.findById(blog.id)
    assert.strictEqual(unchanged.title, blog.title)
  })

  test('only the creator can change the content', async () => {
    const [blog] = await helper.blogsInDb()
    const url = `/api/blogs/${blog.id}`
    const changes = { title: 'New title' }
    await api.put(url).send(changes).expect(401)

    const otherToken = await addSecondUser()
    await api.put(url)
      .set('Authorization', `Bearer ${otherToken}`)
      .send(changes)
      .expect(403)

    const response = await api.put(url)
      .set('Authorization', `Bearer ${token}`)
      .send(changes)
      .expect(200)
    assert.strictEqual(response.body.title, changes.title)
  })

  test('returns 404 for a missing blog', async () => {
    const id = new mongoose.Types.ObjectId()
    await api.put(`/api/blogs/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ likes: 5 }).expect(404)
  })
})

after(async () => {
  await mongoose.connection.close()
})
