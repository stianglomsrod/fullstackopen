const { test } = require('node:test')
const assert = require('node:assert/strict')
const listHelper = require('../utils/list_helper')

test('dummy returns one', () => {
  assert.strictEqual(listHelper.dummy([]), 1)
})
