const Blog = ({ blog, user, likeBlog, removeBlog }) => {
  if (!blog) {
    return <p>Blog not found</p>
  }

  return (
    <article>
      <h2>{blog.title}</h2>
      <p>{blog.author}</p>
      <p>
        {/^https?:\/\//i.test(blog.url)
          ? <a href={blog.url}>{blog.url}</a>
          : blog.url
        }
      </p>
      <p>
        <span>Likes: {blog.likes}</span>{' '}
        {user && <button onClick={() => likeBlog(blog)}>Like</button>}
      </p>
      <p>Added by {blog.user?.name || blog.user?.username}</p>
      {user && blog.user?.username === user.username && (
        <button onClick={() => removeBlog(blog)}>Remove</button>
      )}
    </article>
  )
}

export default Blog
