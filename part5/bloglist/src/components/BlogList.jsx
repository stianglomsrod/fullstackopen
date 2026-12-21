import { Link } from 'react-router-dom'

const BlogList = ({ blogs }) => {
  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <div>
      <h2>Blogs</h2>
      {blogs.length === 0 && <p>No blogs yet.</p>}
      <ul>
        {sortedBlogs.map(blog =>
          <li key={blog.id}>
            <Link to={`/blogs/${blog.id}`}>{blog.title}</Link> {blog.author}
            <span> Likes: {blog.likes}</span>
          </li>
        )}
      </ul>
    </div>
  )
}

export default BlogList
