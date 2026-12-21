import styled from 'styled-components'

export const Page = styled.div`
  max-width: 820px;
  margin: auto;
  padding: 0 16px;
  color: #182e29;
  font: 1rem/1.5 system-ui, sans-serif;
  overflow-wrap: anywhere;

  a {
    color: #155d4b;
    text-underline-offset: 3px;
  }

  a:hover {
    color: #913d22;
  }

  h2 {
    font: bold 2.2rem Georgia, serif;
  }
`

export const Form = styled.form`
  max-width: 420px;
  margin: 40px auto;
  padding: 0 12px;

  label {
    display: block;
    font-weight: 600;
    margin-bottom: 6px;
  }

  input {
    box-sizing: border-box;
    width: 100%;
    font: inherit;
    padding: 11px;
    margin-bottom: 20px;
    border: 1px solid #a4b4ae;
    border-radius: 5px;
  }

  input:focus {
    outline: 2px solid #166653;
    outline-offset: 2px;
  }

  button[type='button'] {
    border: 0;
    background: none;
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
    margin-left: 12px;
  }
`

export const Button = styled.button`
  padding: 10px 20px;
  font: inherit;
  font-weight: 600;
  color: white;
  background: #155d4b;
  border: none;
  border-radius: 5px;
  cursor: pointer;

  &:hover {
    background: #0b4435;
  }
`
