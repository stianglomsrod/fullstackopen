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

describe('favorite blog', () => {
  test('an empty list has no favorite', () => {
    assert.strictEqual(listHelper.favoriteBlog([]), null)
  })

  test('returns the full blog with the most likes', () => {
    assert.deepStrictEqual(listHelper.favoriteBlog(blogs), blogs[1])
  })

  test('keeps the first blog when likes are equal', () => {
    const tied = [blogs[0], { title: 'React', author: 'Lin', likes: 3 }]
    assert.deepStrictEqual(listHelper.favoriteBlog(tied), blogs[0])
  })
})

describe('most blogs', () => {
  test('an empty list has no authors', () => {
    assert.strictEqual(listHelper.mostBlogs([]), null)
  })

  test('counts separate posts by the same author', () => {
    assert.deepStrictEqual(listHelper.mostBlogs(blogs), { author: 'Ada', blogs: 2 })
  })
})

describe('most likes', () => {
  test('an empty list has no authors', () => {
    assert.strictEqual(listHelper.mostLikes([]), null)
  })

  test('combines likes from different posts by the same author', () => {
    assert.deepStrictEqual(listHelper.mostLikes(blogs), { author: 'Ada', likes: 9 })
  })

  test('the author with fewer posts can have the most likes', () => {
    const moreBlogs = blogs.concat({ title: 'Node', author: 'Lin', likes: 10 })
    assert.deepStrictEqual(listHelper.mostLikes(moreBlogs), { author: 'Lin', likes: 10 })
  })
})
