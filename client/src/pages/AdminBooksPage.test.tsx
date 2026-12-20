import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import AdminBooksPage from './AdminBooksPage.tsx'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe'

vi.mock('../hooks/useBooks')
vi.mock('../hooks/useMe')

const books = [
  { id: '1', title: '1984', author: 'George Orwell', genre: 'Dystopian', publishedYear: 1949, copies: 2 },
  { id: '2', title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy', publishedYear: 1937, copies: 0 },
]

const renderPage = (role: 'member' | 'librarian' | 'admin' = 'librarian') => {
  vi.mocked(useBooks).mockReturnValue({ books, loading: false, error: null, reload: vi.fn() })
  vi.mocked(useMe).mockReturnValue({ user: { role }, loading: false } as unknown as ReturnType<typeof useMe>)

  render(
    <MemoryRouter initialEntries={['/admin/books']}>
      <Routes>
        <Route path="/admin/books" element={<AdminBooksPage />} />
        <Route path="/" element={<p>Home page</p>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('AdminBooksPage', () => {
  it('shows a table row for each book with title, author, genre and copies', () => {
    renderPage('librarian')

    expect(screen.getAllByRole('row')).toHaveLength(3)
    expect(screen.getByRole('cell', { name: '1984' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'J.R.R. Tolkien' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Fantasy' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '2' })).toBeInTheDocument()
  })

  it('sends a member back to the home page', async () => {
    renderPage('member')

    expect(await screen.findByText('Home page')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})