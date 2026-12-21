import styled from 'styled-components'

const Message = styled.p`
  padding: 12px 16px;
  border-left: 4px solid;
  background: ${props => props.$error ? '#fcebea' : '#e3f3e9'};
  color: ${props => props.$error ? '#95281f' : '#12533f'};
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
