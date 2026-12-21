import { useState } from 'react'

const Blog = ({ blog, user, likeBlog, removeBlog }) => {
  const [visible, setVisible] = useState(false)

  return (
    <article style={{ border: '1px solid #aaa', padding: 10, marginTop: 8 }}>
      <div>
        {blog.title} {blog.author}{' '}
        <button onClick={() => setVisible(!visible)}>{visible ? 'Hide' : 'View'}</button>
      </div>
      {visible && (
        <div>
          <div>{blog.url}</div>
          <div>
            <span>Likes: {blog.likes}</span>{' '}
            {user && <button onClick={() => likeBlog(blog)}>Like</button>}
          </div>
          <div>Added by {blog.user?.name || blog.user?.username}</div>
          {user && blog.user?.username === user.username && (
            <button onClick={() => removeBlog(blog)}>Remove</button>
          )}
        </div>
      )}
    </article>
  )
}

export default Blog
