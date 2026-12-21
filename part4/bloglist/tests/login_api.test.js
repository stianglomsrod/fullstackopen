const { test, beforeEach, after } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const supertest = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../app')
const config = require('../utils/config')
const helper = require('./test_helper')

const api = supertest(app)
const credentials = {
  username: helper.initialUser.username,
  password: helper.initialUser.password,
}

beforeEach(async () => {
  await helper.resetDatabase()
  await api.post('/api/users').send(helper.initialUser).expect(201)
})

test('login returns the user and a token valid for one hour', async () => {
  const response = await api.post('/api/login').send(credentials).expect(200)
  const token = jwt.verify(response.body.token, config.SECRET)

  assert.strictEqual(response.body.username, credentials.username)
  assert.strictEqual(response.body.name, helper.initialUser.name)
  assert.strictEqual(response.body.passwordHash, undefined)
  assert.strictEqual(token.username, credentials.username)
  assert.ok(token.id)
  assert.strictEqual(token.exp - token.iat, 3600)
})

test('rejects the wrong password', async () => {
  const response = await api.post('/api/login')
    .send({ ...credentials, password: 'wrong' })
    .expect(401)

  assert.strictEqual(response.body.token, undefined)
})

test('rejects an unknown username', async () => {
  await api.post('/api/login')
    .send({ ...credentials, username: 'unknown' })
    .expect(401)
})

after(async () => {
  await mongoose.connection.close()
})
