const Notification = ({ message }) => {
  if (!message) {
    return null
  }

  return (
    <p role="alert" style={{ color: message.error ? 'crimson' : 'green' }}>
      {message.text}
    </p>
  )
}

export default Notification
