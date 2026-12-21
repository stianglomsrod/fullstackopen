const mongoose = require('mongoose')

const url = process.env.MONGODB_URI

mongoose.connect(url, { family: 4 })
  .then(() => {
    console.log('connected to MongoDB')
  })
  .catch((error) => {
    console.error('error connecting to MongoDB:', error.name)
    process.exit(1)
  })

const personSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    required: true,
    minLength: [3, 'Name must be at least 3 characters long'],
  },
  number: {
    type: String,
    trim: true,
    required: true,
    minLength: [8, 'Phone number must be at least 8 characters long'],
    validate: {
      validator: (number) => /^\d{2,3}-\d+$/.test(number),
      message: 'Use a phone number like 09-1234556 or 040-22334455',
    },
  },
})

personSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  }
})

module.exports = mongoose.model('Person', personSchema)
