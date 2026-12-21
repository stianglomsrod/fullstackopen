const { test, describe, beforeEach, after } = require('node:test')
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

describe('invalid users', () => {
  const expectInvalidUser = async (data) => {
    const before = await User.countDocuments()
    const response = await api.post('/api/users').send(data).expect(400)

    assert.ok(response.body.error)
    assert.strictEqual(await User.countDocuments(), before)
  }

  test('username is required', async () => {
    await expectInvalidUser({ password: newUser.password })
  })

  test('username needs at least three characters', async () => {
    await expectInvalidUser({ ...newUser, username: 'ab' })
  })

  test('password is required', async () => {
    await expectInvalidUser({ username: newUser.username })
  })

  test('password needs at least three characters', async () => {
    await expectInvalidUser({ ...newUser, password: 'ab' })
  })

  test('password cannot exceed the bcrypt input limit', async () => {
    await expectInvalidUser({ ...newUser, password: 'x'.repeat(73) })
  })

  test('username must be unique', async () => {
    await api.post('/api/users').send(newUser).expect(201)
    await expectInvalidUser({ ...newUser, name: 'Someone else' })
  })
})

after(async () => {
  await mongoose.connection.close()
})
