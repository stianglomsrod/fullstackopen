import { useState } from 'react'

const Blog = ({ blog, likeBlog }) => {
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
            <button onClick={() => likeBlog(blog)}>Like</button>
          </div>
          <div>Added by {blog.user?.name || blog.user?.username}</div>
        </div>
      )}
    </article>
  )
}

export default Blog
