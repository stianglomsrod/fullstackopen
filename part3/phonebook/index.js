require('dotenv').config()
const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const Person = require('./models/person')

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.static('dist'))

morgan.token('body', (req) => {
  if (req.method === 'POST' && process.env.NODE_ENV !== 'production') {
    return JSON.stringify(req.body)
  }
  return ''
})

app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))

app.get('/api/persons', (req, res, next) => {
  Person.find({})
    .then((persons) => {
      res.json(persons)
    })
    .catch((error) => next(error))
})

app.get('/info', (req, res, next) => {
  Person.find({})
    .then((persons) => {
      const now = new Date()
      res.send(
        `<p>Phonebook has info for ${persons.length} people</p>
         <p>${now}</p>`
      )
    })
    .catch((error) => next(error))
})

app.get('/api/persons/:id', (req, res, next) => {
  Person.findById(req.params.id)
    .then((person) => {
      if (person) {
        res.json(person)
      } else {
        res.status(404).json({ error: 'Contact not found' })
      }
    })
    .catch((error) => next(error))
})

app.delete('/api/persons/:id', (req, res, next) => {
  Person.findByIdAndDelete(req.params.id)
    .then(() => {
      res.status(204).end()
    })
    .catch((error) => next(error))
})

app.post('/api/persons', (req, res, next) => {
  const body = req.body || {}

  if (typeof body.name !== 'string') {
    return res.status(400).json({ error: 'name missing' })
  }

  if (typeof body.number !== 'string') {
    return res.status(400).json({ error: 'number missing' })
  }

  const person = new Person({
    name: body.name,
    number: body.number,
  })

  person.save()
    .then((savedPerson) => {
      res.status(201).json(savedPerson)
    })
    .catch((error) => next(error))
})

app.put('/api/persons/:id', (req, res, next) => {
  const { number } = req.body || {}

  if (typeof number !== 'string') {
    return res.status(400).json({ error: 'number missing' })
  }

  Person.findById(req.params.id)
    .then((person) => {
      if (!person) {
        return res.status(404).json({ error: 'Contact not found' })
      }

      person.number = number
      return person.save().then((updatedPerson) => {
        res.json(updatedPerson)
      })
    })
    .catch((error) => next(error))
})

const unknownEndpoint = (req, res) => {
  res.status(404).json({ error: 'Unknown endpoint' })
}

app.use(unknownEndpoint)

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: error.message })
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid person id' })
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' })
  }

  if (error.name.startsWith('Mongo')) {
    return res.status(503).json({ error: 'Database unavailable' })
  }

  res.status(error.status || 500).json({ error: 'Internal server error' })
}

app.use(errorHandler)

const PORT = process.env.PORT || 3001
app.listen(PORT, process.env.HOST, () => {
  console.log(`Server running on port ${PORT}`)
})
