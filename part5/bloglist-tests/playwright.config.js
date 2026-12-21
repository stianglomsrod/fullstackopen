const { defineConfig } = require('@playwright/test')
const { randomUUID } = require('node:crypto')

module.exports = defineConfig({
  testDir: './tests',
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:5175'
  },
  webServer: [
    {
      command: 'npm run start:test',
      cwd: '../../part4/bloglist',
      url: 'http://127.0.0.1:3004/api/blogs',
      env: {
        PORT: '3004',
        TEST_MONGODB_URI: 'mongodb://127.0.0.1:27017/bloglist_e2e',
        SECRET: randomUUID()
      }
    },
    {
      command: 'npm run dev -- --mode test --port 5175 --strictPort',
      cwd: '../bloglist',
      url: 'http://127.0.0.1:5175'
    }
  ]
})
