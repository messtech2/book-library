import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import BookCard from './BookCard'

    const book = {
  id: '1',
  title: 'The Great Gatsby',
  author: 'F. Scott Fitzgerald',
  isbn: '9780743273565',
  genre: 'Classic',
  publishedYear: 1925,
  copies: 1,
}
describe('BookCard', () => {
  it('should display the book title', () => {
    render(
      <MemoryRouter>
        <BookCard
          book={{
            ...book,
            title: 'The Great Gatsby',
          }}
        />
      </MemoryRouter>
    )

    expect(screen.getByRole('link', { name: 'The Great Gatsby' })).toBeInTheDocument()
  })
  it('shows "Available" when the book has copies', () => {
      render(
        <MemoryRouter>
          <BookCard
            book={{
             ...book,
              copies: 1,
            }}
          />
        </MemoryRouter>
      )
  
      expect(screen.getByText('Available')).toBeInTheDocument()
    })
    it('shows "Checked out" when the book has no copies', () => {
    render(
      <MemoryRouter>
        <BookCard
          book={{
            ...book,
            copies: 0,
          }}
        />
      </MemoryRouter>
    )

expect(screen.getByText('Checked out')).toBeInTheDocument()  })
})    