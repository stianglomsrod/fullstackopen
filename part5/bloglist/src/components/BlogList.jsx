import { Link } from 'react-router-dom'
import styled from 'styled-components'

const List = styled.ul`
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 18px 0;
    border-bottom: 1px solid #ccd9d4;
  }

  a {
    display: block;
    font: bold 1.3rem Georgia, serif;
    margin-bottom: 4px;
  }

  span {
    color: #50655e;
    white-space: nowrap;
  }
`

const BlogList = ({ blogs }) => {
  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <main>
      <h2>Blogs</h2>
      {blogs.length === 0 && <p>No blogs yet.</p>}
      <List>
        {sortedBlogs.map(blog =>
          <li key={blog.id}>
            <div>
              <Link to={`/blogs/${blog.id}`}>{blog.title}</Link>
              {blog.author}
            </div>
            <span>Likes: {blog.likes}</span>
          </li>
        )}
      </List>
    </main>
  )
}

export default BlogList
