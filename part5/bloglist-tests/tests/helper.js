const login = async (page, username, password) => {
  await page.getByRole('link', { name: 'Log in' }).click()
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Log in' }).click()
}

const createBlog = async (page, title) => {
  await page.getByRole('link', { name: 'Create new blog' }).click()
  await page.getByLabel('Title').fill(title)
  await page.getByLabel('Author').fill('Grace Example')
  await page.getByLabel('URL').fill('https://example.org/react')
  await page.getByRole('button', { name: 'Create', exact: true }).click()
  await page.getByRole('link', { name: title }).waitFor()
}

module.exports = { login, createBlog }
