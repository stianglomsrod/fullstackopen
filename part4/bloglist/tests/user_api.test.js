const { test, beforeEach, after } = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)
const newUser = {
  username: 'ada',
  name: 'Ada Example',
  password: 'test-password',
}

beforeEach(async () => {
  await helper.resetDatabase()
})

test('creates a user and stores only a password hash', async () => {
  const response = await api.post('/api/users').send(newUser).expect(201)

  assert.strictEqual(response.body.username, newUser.username)
  assert.strictEqual(response.body.password, undefined)
  assert.strictEqual(response.body.passwordHash, undefined)

  const saved = await User.findById(response.body.id).lean()
  assert.strictEqual(saved.password, undefined)
  assert.ok(await bcrypt.compare(newUser.password, saved.passwordHash))
})

test('lists users without passwords or hashes', async () => {
  await api.post('/api/users').send(newUser).expect(201)
  const response = await api.get('/api/users').expect(200)

  assert.strictEqual(response.body.length, 1)
  const user = response.body[0]
  assert.strictEqual(user.name, newUser.name)
  assert.strictEqual(user.password, undefined)
  assert.strictEqual(user.passwordHash, undefined)
})

after(async () => {
  await mongoose.connection.close()
})
