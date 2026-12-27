import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import BookDetailPage from './BookDetailPage'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe'
import { useBorrowBook } from '../hooks/useBorrowBook'
import { useDeleteBook } from '../hooks/useDeleteBook'

vi.mock('../hooks/useBooks')
vi.mock('../hooks/useMe')
vi.mock('../hooks/useBorrowBook')
vi.mock('../hooks/useDeleteBook')

const mockUseBooks = (overrides: Partial<ReturnType<typeof useBooks>> = {}) => {
  vi.mocked(useBooks).mockReturnValue({
    books: [],
    loading: false,
    error: null,
    reload: vi.fn(),
    ...overrides,
  })
}

type Options = {
  role?: 'member' | 'admin' | 'librarian'
  copies?: number
  borrow?: Record<string, unknown>
}

const renderPage = ({
  role = 'member',
  copies = 1,
  borrow = {},
}: Options = {}) => {
  mockUseBooks({
    books: [
      {
        id: '1',
        title: 'Book 1',
        author: 'Author 1',
        isbn: '1234567890',
        genre: 'Fiction',
        publishedYear: 2020,
        copies: copies,
      },
    ],
  })
  vi.mocked(useMe).mockReturnValue({
    user: {
      id: 'user-1',
      firstName: 'Test',
      lastName: 'Member',
      email: 'member@example.com',
      role: role,
    },
    loading: false,
    error: null,
    reload: vi.fn(),
  })
  vi.mocked(useBorrowBook).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
    isSuccess: false,
    error: null,
    ...borrow,
  } as unknown as ReturnType<typeof useBorrowBook>)
  vi.mocked(useDeleteBook).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
  } as unknown as ReturnType<typeof useDeleteBook>)
}

describe('BookDetailPage', () => {
  it('shows the Borrow button for a member', () => {
    renderPage({ role: 'member', copies: 1 })

    render(
      <MemoryRouter initialEntries={['/books/1']}>
        <Routes>
          <Route path="/books/:id" element={<BookDetailPage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: 'Borrow' })).toBeInTheDocument()
  })

  it('does not show the Borrow button for an admin or a librarian', () => {
    renderPage({ role: 'admin', copies: 1 })

    render(
      <MemoryRouter initialEntries={['/books/1']}>
        <Routes>
          <Route path="/books/:id" element={<BookDetailPage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(
      screen.queryByRole('button', { name: 'Borrow' }),
    ).not.toBeInTheDocument()
  })

  it('disables the Borrow button when there are no copies', () => {
    renderPage({ role: 'member', copies: 0 })

    render(
      <MemoryRouter initialEntries={['/books/1']}>
        <Routes>
          <Route path="/books/:id" element={<BookDetailPage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: 'Borrow' })).toBeDisabled()
  })

  it('shows the server message when borrowing fails', () => {
    renderPage({
      role: 'member',
      copies: 1,
      borrow: { isError: true, error: { message: 'No copies available' } },
    })

    render(
      <MemoryRouter initialEntries={['/books/1']}>
        <Routes>
          <Route path="/books/:id" element={<BookDetailPage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('No copies available')).toBeInTheDocument()
  })
})
