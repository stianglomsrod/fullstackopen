const { describe, test } = require('node:test')
const assert = require('node:assert/strict')
const listHelper = require('../utils/list_helper')

test('dummy returns one', () => {
  assert.strictEqual(listHelper.dummy([]), 1)
})

const blogs = [
  { title: 'Routing', author: 'Ada', likes: 3 },
  { title: 'Testing', author: 'Grace', likes: 8 },
  { title: 'Middleware', author: 'Ada', likes: 6 },
]

describe('total likes', () => {
  test('an empty list has no likes', () => {
    assert.strictEqual(listHelper.totalLikes([]), 0)
  })

  test('one blog has its own likes', () => {
    assert.strictEqual(listHelper.totalLikes([blogs[0]]), 3)
  })

  test('adds up likes from every blog', () => {
    assert.strictEqual(listHelper.totalLikes(blogs), 17)
  })
})
