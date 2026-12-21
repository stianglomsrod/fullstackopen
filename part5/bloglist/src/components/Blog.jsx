import styled from 'styled-components'
import { Button } from '../styles'

const Post = styled.article`
  margin: 40px 0;

  h2 {
    margin: 8px 0;
  }

  small {
    color: #50655e;
  }

  footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;
    border-top: 1px solid #ccd9d4;
    margin-top: 28px;
    padding-top: 18px;
  }
`

const RemoveButton = styled(Button)`
  margin-left: auto;
  background: white;
  border: 1px solid;
  color: #95281f;

  &:hover {
    background: #fcebea;
  }
`

const Blog = ({ blog, user, likeBlog, removeBlog }) => {
  if (!blog) {
    return <p>Blog not found</p>
  }

  return (
    <Post>
      {blog.user && <small>Added by {blog.user.name || blog.user.username}</small>}
      <h2>{blog.title}</h2>
      {blog.author && <p>{blog.author}</p>}
      {/^https?:\/\//i.test(blog.url)
        ? <a href={blog.url}>{blog.url}</a>
        : blog.url
      }
      <footer>
        <span>Likes: {blog.likes}</span>
        {user && <Button onClick={() => likeBlog(blog)}>Like</Button>}
        {user && blog.user?.username === user.username && (
          <RemoveButton onClick={() => removeBlog(blog)}>Remove</RemoveButton>
        )}
      </footer>
    </Post>
  )
}

export default Blog
