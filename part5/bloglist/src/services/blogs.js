import axios from 'axios'

const baseUrl = '/api/blogs'

const getAll = async () => {
  const response = await axios.get(baseUrl)
  return response.data
}

const auth = token => ({
  headers: { Authorization: `Bearer ${token}` }
})

const create = async (blog, token) => {
  const response = await axios.post(baseUrl, blog, auth(token))
  return response.data
}

const update = async (id, blog, token) => {
  const response = await axios.put(`${baseUrl}/${id}`, blog, auth(token))
  return response.data
}

const remove = async (id, token) => {
  await axios.delete(`${baseUrl}/${id}`, auth(token))
}

export default { getAll, create, update, remove }
