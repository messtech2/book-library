import mongoose from 'mongoose'
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import app from '../app.js'
import { Book } from '../models/book.js'
import request from 'supertest'
import { User } from '../models/user.js'
import { Loan } from '../models/loan.js'

const validUser = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  password: 'password123',
  role: 'member',
}

const loginAs = async (
  role: 'member' | 'librarian' | 'admin',
  email = validUser.email,
) => {
  const agent = request.agent(app)

  const registerResponse = await agent
    .post('/api/auth/register')
    .send({ ...validUser, email })
  if (registerResponse.status !== 201) {
    throw new Error(`register failed with ${registerResponse.status}`)
  }

  await User.updateOne({ email }, { role })

  const loginResponse = await agent.post('/api/auth/login').send({
    email,
    password: validUser.password,
  })
  if (loginResponse.status !== 200) {
    throw new Error(`login failed with ${loginResponse.status}`)
  }

  return agent
}

const getBookId = async (title = 'Book One') => {
  const book = await Book.findOne({ title })
  if (!book) throw new Error(`${title} not found`)
  return book.id as string
}
beforeAll(async () => {
  const mongoUrl = process.env.MONGO_URL_TEST
  if (!mongoUrl) {
    throw new Error('MONGO_URL_TEST is not defined')
  }
  await mongoose.connect(mongoUrl)
  await Loan.syncIndexes()
})

beforeEach(async () => {
  await Loan.deleteMany({})
  await Book.deleteMany({})
  await User.deleteMany({})
  await Book.insertMany([
    {
      title: 'Book One',
      author: 'Author One',
      publishedYear: 2020,
      isbn: '1234567890',
      copies: 1,
    },
    {
      title: 'Book Two',
      author: 'Author Two',
      publishedYear: 2021,
      isbn: '0987654321',
      copies: 0,
    },
  ])
})

afterAll(async () => {
  await mongoose.disconnect()
})

const createLoan = async (
  borrowerEmail: string,
  bookTitle = 'Book One',
  returnedAt?: Date,
) => {
  const user = await User.findOne({ email: borrowerEmail })
  const book = await Book.findOne({ title: bookTitle })
  if (!user || !book) throw new Error('loan setup failed')
  return Loan.create({
    user: user._id,
    book: book._id,
    dueAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    ...(returnedAt !== undefined ? { returnedAt } : {}),
  })
}
describe('POST /api/books/:id/borrow', () => {
  describe('Successful borrow', () => {
    it.each(['member', 'librarian', 'admin'] as const)(
      'should return 201 when a %s borrows a book',
      async (role) => {
        const id = await getBookId()
        const agent = await loginAs(role)

        const res = await agent.post(`/api/books/${id}/borrow`)

        expect(res.status).toBe(201)
      },
    )

    it('should decrease the copies of the book by 1', async () => {
      const id = await getBookId()
      const agent = await loginAs('member')

      await agent.post(`/api/books/${id}/borrow`)

      const book = await Book.findById(id)
      expect(book?.copies).toBe(0)
    })

    it('should set dueAt to 30 days after borrowedAt', async () => {
      const id = await getBookId()
      const agent = await loginAs('member')

      const res = await agent.post(`/api/books/${id}/borrow`)

      const borrowedAt = new Date(res.body.borrowedAt).getTime()
      const dueAt = new Date(res.body.dueAt).getTime()
      const thirtyDays = 30 * 24 * 60 * 60 * 1000

      expect(res.status).toBe(201)
      expect(Math.abs(dueAt - borrowedAt - thirtyDays)).toBeLessThan(1000)
    })

    it('should leave returnedAt empty, since the book is not returned yet', async () => {
      const id = await getBookId()
      const agent = await loginAs('member')

      const res = await agent.post(`/api/books/${id}/borrow`)

      expect(res.status).toBe(201)
      expect(res.body.returnedAt).toBeUndefined()
    })

    it('should create a loan with the correct user and book', async () => {
      const id = await getBookId()
      const agent = await loginAs('member')

      const res = await agent.post(`/api/books/${id}/borrow`)

      const user = await User.findOne({ email: validUser.email })
      if (!user) throw new Error('User not found')

      const loan = await Loan.findOne({
        book: new mongoose.Types.ObjectId(id),
        user: user._id,
      })

      expect(res.status).toBe(201)
      expect(loan).not.toBeNull()
      expect(loan?.user.toString()).toBe(user.id)
      expect(loan?.book.toString()).toBe(id)
      expect(loan?.borrowedAt.toISOString()).toBe(res.body.borrowedAt)
      expect(loan?.dueAt.toISOString()).toBe(res.body.dueAt)
      expect(loan?.returnedAt).toBeUndefined()
    })
  })

  describe('Failed borrow', () => {
    it('should return 401 if the user is not authenticated', async () => {
      const id = await getBookId()

      const res = await request(app).post(`/api/books/${id}/borrow`)

      expect(res.status).toBe(401)
    })

    it('should return 400 if the id is not a valid ObjectId', async () => {
      const agent = await loginAs('member')

      const res = await agent.post('/api/books/invalid_id/borrow')

      expect(res.status).toBe(400)
    })

    it('should return 404 if the book does not exist', async () => {
      const agent = await loginAs('member')
      const missingId = new mongoose.Types.ObjectId().toString()

      const res = await agent.post(`/api/books/${missingId}/borrow`)

      expect(res.status).toBe(404)
      expect(res.body.error).toBe('Book not found')
    })

    it('should return 409 if the same user borrows the same book twice', async () => {
      const id = await getBookId()
      await Book.updateOne({ _id: id }, { copies: 2 })
      const agent = await loginAs('member')

      const first = await agent.post(`/api/books/${id}/borrow`)
      const res = await agent.post(`/api/books/${id}/borrow`)

      const book = await Book.findById(id)
      expect(first.status).toBe(201)
      expect(res.status).toBe(409)
      expect(book?.copies).toBe(1)
    })
    it('should create only one loan when the same user borrows the same book twice at the same time', async () => {
      const id = await getBookId()
      await Book.updateOne({ _id: id }, { copies: 2 })
      const agent = await loginAs('member')

      const [first, second] = await Promise.all([
        agent.post(`/api/books/${id}/borrow`),
        agent.post(`/api/books/${id}/borrow`),
      ])

      const loans = await Loan.find({ book: id })
      const book = await Book.findById(id)

      expect([first.status, second.status].sort()).toEqual([201, 409])
      expect(loans.length).toBe(1)
      expect(book?.copies).toBe(1)
    })

    it('should return 409 if the book has no copies left', async () => {
      const id = await getBookId('Book Two')
      const agent = await loginAs('member')

      const res = await agent.post(`/api/books/${id}/borrow`)

      expect(res.status).toBe(409)
    })

    it('should not change copies or create a loan when the borrow fails', async () => {
      const id = await getBookId('Book Two')
      const agent = await loginAs('member')

      const res = await agent.post(`/api/books/${id}/borrow`)

      const book = await Book.findById(id)
      expect(res.status).toBe(409)
      expect(book?.copies).toBe(0)
      expect(await Loan.countDocuments()).toBe(0)
    })

    it('should return 409 for user B when user A took the last copy', async () => {
      const id = await getBookId()
      const agentA = await loginAs('member', 'a@example.com')
      const agentB = await loginAs('member', 'b@example.com')

      const first = await agentA.post(`/api/books/${id}/borrow`)
      const res = await agentB.post(`/api/books/${id}/borrow`)

      expect(first.status).toBe(201)
      expect(res.status).toBe(409)
    })
  })
})

describe('POST /api/loans/:id/return', () => {
  describe('Who may call it', () => {
    it('should return 401 if the user is not authenticated', async () => {
      const loanId = new mongoose.Types.ObjectId().toString()

      const res = await request(app).post(`/api/loans/${loanId}/return`)

      expect(res.status).toBe(401)
    })

    it('should return 403 if the user is not the borrower and not staff', async () => {
      await loginAs('member', 'a@example.com')
      const loan = await createLoan('a@example.com')
      const agentB = await loginAs('member', 'b@example.com')

      const res = await agentB.post(`/api/loans/${loan._id}/return`)

      expect(res.status).toBe(403)
    })

    it('should return 200 when the borrower returns their own loan', async () => {
      const agent = await loginAs('member', 'a@example.com')
      const loan = await createLoan('a@example.com')

      const res = await agent.post(`/api/loans/${loan._id}/return`)

      expect(res.status).toBe(200)
    })

    it.each(['librarian', 'admin'] as const)(
      'should return 200 when a %s returns any loan',
      async (role) => {
        await loginAs('member', 'a@example.com')
        const loan = await createLoan('a@example.com')
        const agent = await loginAs(role, `${role}@example.com`)

        const res = await agent.post(`/api/loans/${loan._id}/return`)

        expect(res.status).toBe(200)
      },
    )
  })

  describe('Successful return', () => {
    it('should set returnedAt to the current time', async () => {
      const agent = await loginAs('member')
      const bookId = await getBookId()
      const borrowRes = await agent.post(`/api/books/${bookId}/borrow`)
      const returnedAtBefore = Date.now()
      const returnRes = await agent.post(
        `/api/loans/${borrowRes.body.id}/return`,
      )
      const returnedAt = new Date(returnRes.body.returnedAt).getTime()

      expect(returnRes.status).toBe(200)
      expect(returnedAt).toBeGreaterThanOrEqual(returnedAtBefore)
      expect(returnedAt).toBeLessThanOrEqual(Date.now())
    })

    it('should keep the loan in the database with returnedAt set', async () => {
      const agent = await loginAs('member')
      const bookId = await getBookId()
      const borrowRes = await agent.post(`/api/books/${bookId}/borrow`)

      await agent.post(`/api/loans/${borrowRes.body.id}/return`)
      const loan = await Loan.findById(borrowRes.body.id)

      expect(loan?.returnedAt).toBeInstanceOf(Date)
    })

    it('should respond with the updated loan', async () => {
      const agent = await loginAs('member')
      const bookId = await getBookId()
      const borrowRes = await agent.post(`/api/books/${bookId}/borrow`)

      const returnRes = await agent.post(
        `/api/loans/${borrowRes.body.id}/return`,
      )

      expect(returnRes.status).toBe(200)
      expect(returnRes.body).toHaveProperty('id')
      expect(returnRes.body).toHaveProperty('returnedAt')
    })

    it('should increase copies by 1 on the returned book only', async () => {
      const agent = await loginAs('member')
      const bookId = await getBookId()
      const otherBookId = await getBookId('Book Two')

      const borrowRes = await agent.post(`/api/books/${bookId}/borrow`)
      const beforeBook = await Book.findById(bookId)
      const beforeOtherBook = await Book.findById(otherBookId)

      await agent.post(`/api/loans/${borrowRes.body.id}/return`)
      const afterBook = await Book.findById(bookId)
      const afterOtherBook = await Book.findById(otherBookId)

      expect(afterBook?.copies).toBe((beforeBook?.copies ?? 0) + 1)
      expect(afterOtherBook?.copies).toBe(beforeOtherBook?.copies)
    })
  })

  describe('Failed return', () => {
    it('should return 400 if the id is malformed', async () => {
      const agent = await loginAs('member')

      const res = await agent.post(`/api/loans/invalid-id/return`)

      expect(res.status).toBe(400)
    })

    it('should return 404 if the loan does not exist', async () => {
      const agent = await loginAs('member')

      const missingId = new mongoose.Types.ObjectId().toString()
      const res = await agent.post(`/api/loans/${missingId}/return`)

      expect(res.status).toBe(404)
      expect(res.body.error).toBe('Loan not found')
    })

    it('should return 409 if the loan is already returned', async () => {
      const agent = await loginAs('member', 'returned@example.com')
      const loan = await createLoan(
        'returned@example.com',
        'Book One',
        new Date(),
      )

      const res = await agent.post(`/api/loans/${loan._id}/return`)

      expect(res.status).toBe(409)
      expect(res.body.error).toBe('Loan already returned')
    })

    it('should not change copies when the return fails', async () => {
      const agent = await loginAs('member', 'returned@example.com')
      const loan = await createLoan(
        'returned@example.com',
        'Book One',
        new Date(),
      )
      const bookId = await getBookId()
      const beforeBook = await Book.findById(bookId)

      const res = await agent.post(`/api/loans/${loan._id}/return`)
      const afterBook = await Book.findById(bookId)

      expect(res.status).toBe(409)
      expect(afterBook?.copies).toBe(beforeBook?.copies)
    })
  })
})

describe('GET /api/loans/mine', () => {
  it('should return 401 if the user is not authenticated', async () => {
    const res = await request(app).get('/api/loans/mine')
    expect(res.status).toBe(401)
  })

  it('should return 200 and an empty array when the user has no loans', async () => {
    const agent = await loginAs('member', 'user1@example.com')
    const res = await agent.get('/api/loans/mine')
    expect(res.body).toEqual([])
    expect(res.status).toBe(200)
  })
  it('should return only the loans of the logged-in user', async () => {
    const agentA = await loginAs('member', 'user1@example.com')
    const agentB = await loginAs('member', 'user2@example.com')

    await createLoan('user1@example.com', 'Book One')
    await createLoan('user2@example.com', 'Book Two')

    const res = await agentA.get('/api/loans/mine')

    expect(res.body.length).toBe(1)
    expect(res.body[0].book.title).toBe('Book One')
    expect(res.status).toBe(200)
  })

  it('should include returned loans as well as active ones', async () => {
    const agent = await loginAs('member', 'user1@example.com')
    await createLoan(
      'user1@example.com',
      'Book One',
      new Date(Date.now() - 1000 * 60 * 60 * 24),
    ) // returned yesterday
    await createLoan('user1@example.com', 'Book Two')

    const res = await agent.get('/api/loans/mine')

    expect(res.status).toBe(200)
    expect(res.body.length).toBe(2)

    expect(
      res.body.filter((loan: { returnedAt?: string }) => loan.returnedAt),
    ).toHaveLength(1)
    expect(
      res.body.filter((loan: { returnedAt?: string }) => !loan.returnedAt),
    ).toHaveLength(1)
  })

  it('should list the newest loan first', async () => {
    const agent = await loginAs('member', 'user1@example.com')

    await createLoan('user1@example.com', 'Book One')
    await createLoan('user1@example.com', 'Book Two')

    const res = await agent.get('/api/loans/mine')

    expect(res.body[0].book.title).toBe('Book Two')
    expect(res.body[1].book.title).toBe('Book One')
    expect(res.body.length).toBe(2)
    expect(res.status).toBe(200)
  })
  it('should include the title of each book', async () => {
    const agent = await loginAs('member', 'user1@example.com')
    await createLoan('user1@example.com', 'Book One')
    const res = await agent.get('/api/loans/mine')

    expect(res.status).toBe(200)
    expect(res.body.length).toBe(1)
    expect(res.body[0].book.title).toBe('Book One')
  })
})
