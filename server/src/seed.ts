import mongoose from 'mongoose'
import connectDb from './db.js'
import { Book } from './models/book.js'

await connectDb()
const books = await Book.find()

if (books.length > 0) {
  console.log('Books already exist in the database. Skipping seeding.')
} else {
  await Book.deleteMany({})
  const inserted = await Book.insertMany([
    {
      title: 'Wuthering Heights',
      author: 'Emily Brontë',
      isbn: '978-0-7432-7356-5',
      publishedYear: 1847,
      genre: 'Gothic Romance',
      copies: 0,
    },
    {
      title: 'The Brothers Karamazov',
      author: 'Fyodor Dostoevsky',
      isbn: '978-0-06-112008-4',
      publishedYear: 1880,
      genre: 'Classic',
      copies: 2,
    },
    {
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      isbn: '978-0-452-28423-4',
      publishedYear: 1925,
      genre: 'Classic',
      copies: 0,
    },
    {
      title: 'The Martian',
      author: 'Andy Weir',
      isbn: '978-0-452-32423-7',
      publishedYear: 2011,
      genre: 'Science Fiction',
      copies: 1,
    },
  ])
  console.log(`Seeded ${inserted.length} books`)
}

await mongoose.disconnect()
