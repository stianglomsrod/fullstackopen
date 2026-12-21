import styled from 'styled-components'

const Message = styled.p`
  background: whitesmoke;
  color: ${props => props.$error ? 'darkred' : 'darkgreen'};
  border: 2px solid;
  border-radius: 5px;
  padding: 10px;
`

const Notification = ({ message }) => {
  if (!message) {
    return null
  }

  return (
    <Message role="alert" $error={message.error}>
      {message.text}
    </Message>
  )
}

export default Notification
