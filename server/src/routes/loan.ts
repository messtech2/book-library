import express from 'express'
import mongoose from 'mongoose'
import type { Request, Response } from 'express'
import { Book } from '../models/book.js'
import { Loan } from '../models/loan.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = express.Router()

export const loanRoutes = router

router.post(
  '/books/:id/borrow',
  requireAuth,
  async (req: Request, res: Response) => {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid book ID' })
    }
    try {
      const existingBook = await Book.findById(id)
      if (!existingBook) {
        return res.status(404).json({ error: 'Book not found' })
      }
      const existingLoan = await Loan.findOne({
        book: existingBook.id,
        user: res.locals.user.id,
        returnedAt: { $exists: false },
      })
      if (existingLoan) {
        return res
          .status(409)
          .json({ error: 'You have already borrowed this book' })
      }
      const updatedBook = await Book.findOneAndUpdate(
        { _id: existingBook.id, copies: { $gt: 0 } },
        { $inc: { copies: -1 } },
        { returnDocument: 'after' },
      )

      if (!updatedBook) {
        return res.status(409).json({ error: 'No copies available' })
      }

      let loan
      try {
        loan = await Loan.create({
          user: res.locals.user.id,
          book: existingBook.id,
          dueAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        })
      } catch (error) {
        if ((error as { code?: number }).code === 11000) {
          await Book.updateOne(
            { _id: existingBook.id },
            { $inc: { copies: 1 } },
          )
          return res
            .status(409)
            .json({ error: 'You have already borrowed this book' })
        }
        throw error
      }

      res.status(201).json(loan)
    } catch (error) {
      console.error('Error borrowing book:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  },
)
router.post(
  '/loans/:id/return',
  requireAuth,
  async (req: Request, res: Response) => {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid loan ID' })
    }

    try {
      const loan = await Loan.findById(id)
      if (!loan) {
        return res.status(404).json({ error: 'Loan not found' })
      }

      const isStaff =
        res.locals.user.role === 'librarian' || res.locals.user.role === 'admin'
      const isBorrower = loan.user.toHexString() === res.locals.user.id

      if (!isBorrower && !isStaff) {
        return res
          .status(403)
          .json({ error: 'You are not authorized to return this book' })
      }

      const updatedLoan = await Loan.findOneAndUpdate(
        { _id: loan.id, returnedAt: { $exists: false } },
        { returnedAt: new Date() },
        { returnDocument: 'after' },
      )
      if (!updatedLoan) {
        return res.status(409).json({ error: 'Loan already returned' })
      }

      const updatedBook = await Book.findByIdAndUpdate(
        updatedLoan.book,
        {
          $inc: { copies: 1 },
        },
        { returnDocument: 'after' },
      )
      if (!updatedBook) {
        return res.status(404).json({ error: 'Book not found' })
      }
      res.status(200).json(updatedLoan)
    } catch (error) {
      console.error('Error returning book:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  },
)
router.get('/loans/mine', requireAuth, async (req: Request, res: Response) => {
  try {
    const loans = await Loan.find({ user: res.locals.user.id })
      .populate('book', 'title author')
      .sort({ borrowedAt: -1, _id: -1 })
    res.status(200).json(loans)
  } catch (error) {
    console.error('Error fetching loans:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export const routes = router
