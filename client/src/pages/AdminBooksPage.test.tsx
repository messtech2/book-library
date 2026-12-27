import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import AdminBooksPage from './AdminBooksPage.tsx'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe'
import { useDeleteBook } from '../hooks/useDeleteBook.ts'
import { useUpdateBook } from '../hooks/useUpdateBook.ts'
import { userEvent } from '@testing-library/user-event'

vi.mock('../hooks/useBooks')
vi.mock('../hooks/useMe')
vi.mock('../hooks/useDeleteBook')
vi.mock('../hooks/useUpdateBook')

const books = [
  {
    id: '1',
    title: '1984',
    author: 'George Orwell',
    genre: 'Dystopian',
    publishedYear: 1949,
    copies: 2,
  },
  {
    id: '2',
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    genre: 'Fantasy',
    publishedYear: 1937,
    copies: 0,
  },
]

const renderPage = (
  role: 'member' | 'librarian' | 'admin' = 'librarian',
  deleteBook: Record<string, unknown> = {},
  updateBook: Record<string, unknown> = {},
) => {
  vi.mocked(useBooks).mockReturnValue({
    books,
    loading: false,
    error: null,
    reload: vi.fn(),
  })
  vi.mocked(useMe).mockReturnValue({
    user: { role },
    loading: false,
  } as unknown as ReturnType<typeof useMe>)
  vi.mocked(useDeleteBook).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
    ...deleteBook,
  } as unknown as ReturnType<typeof useDeleteBook>)
  vi.mocked(useUpdateBook).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
    error: null,
    reset: vi.fn(),
    ...updateBook,
  } as unknown as ReturnType<typeof useUpdateBook>)

  render(
    <MemoryRouter initialEntries={['/admin/books']}>
      <Routes>
        <Route path="/admin/books" element={<AdminBooksPage />} />
        <Route path="/" element={<p>Home page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('AdminBooksPage', () => {
  it('shows a table row for each book with title, author, genre and copies', () => {
    renderPage('librarian')

    expect(screen.getAllByRole('row')).toHaveLength(3)
    expect(screen.getByRole('cell', { name: '1984' })).toBeInTheDocument()
    expect(
      screen.getByRole('cell', { name: 'J.R.R. Tolkien' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Fantasy' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '2' })).toBeInTheDocument()
  })

  it('sends a member back to the home page', async () => {
    renderPage('member')

    expect(await screen.findByText('Home page')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
  it('shows a Delete button for each book to an admin', () => {
    renderPage('admin')

    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(2)
  })

  it('does not show Delete buttons to a librarian', () => {
    renderPage('librarian')

    expect(
      screen.queryByRole('button', { name: 'Delete' }),
    ).not.toBeInTheDocument()
  })

  it('asks for confirmation and deletes the book of that row', async () => {
    const mutate = vi.fn()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderPage('admin', { mutate })

    const row = screen.getByRole('row', { name: /1984/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Delete' }))

    expect(mutate).toHaveBeenCalledWith('1')
  })

  it('does not delete when the confirmation is cancelled', async () => {
    const mutate = vi.fn()
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderPage('admin', { mutate })

    const row = screen.getByRole('row', { name: /1984/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Delete' }))

    expect(mutate).not.toHaveBeenCalled()
  })

  it('shows the server message when deleting fails', () => {
    renderPage('admin', {
      isError: true,
      error: new Error('You are not allowed to delete books'),
    })

    expect(screen.getByRole('alert')).toHaveTextContent(
      'You are not allowed to delete books',
    )
  })
  //Edit
  it('shows an Edit button for each book to a librarian', () => {
    renderPage('librarian')

    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2)
  })

  it('opens a pop-up with the form filled with the book of that row', async () => {
    renderPage('librarian')

    const row = screen.getByRole('row', { name: /1984/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Edit' }))

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('Edit book')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Title')).toHaveValue('1984')
    expect(within(dialog).getByLabelText('Copies')).toHaveValue(2)
  })

  it('closes the pop-up without saving when Cancel is clicked', async () => {
    const mutate = vi.fn()
    renderPage('librarian', {}, { mutate })

    const row = screen.getByRole('row', { name: /1984/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Edit' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(mutate).not.toHaveBeenCalled()
  })
  it('closes the pop-up with the X button', async () => {
    const mutate = vi.fn()
    renderPage('librarian', {}, { mutate })

    const row = screen.getByRole('row', { name: /1984/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Edit' }))
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(mutate).not.toHaveBeenCalled()
  })

  it('saves the changes with the id of the book and closes the pop-up', async () => {
    const mutate = vi.fn((_variables, options) => options.onSuccess())
    renderPage('librarian', {}, { mutate })

    const row = screen.getByRole('row', { name: /1984/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Edit' }))
    await userEvent.clear(screen.getByLabelText('Title'))
    await userEvent.type(screen.getByLabelText('Title'), '1984 Revised')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(mutate).toHaveBeenCalledWith(
      {
        id: '1',
        data: expect.objectContaining({ title: '1984 Revised', copies: 2 }),
      },
      expect.anything(),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps the pop-up open and shows the server message when saving fails', async () => {
    renderPage(
      'librarian',
      {},
      { isError: true, error: new Error('Invalid book data') },
    )

    const row = screen.getByRole('row', { name: /1984/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Edit' }))

    expect(
      within(screen.getByRole('dialog')).getByText('Invalid book data'),
    ).toBeInTheDocument()
  })
  it('resets the update state when the pop-up is opened', async () => {
    const reset = vi.fn()
    renderPage('librarian', {}, { reset })

    const row = screen.getByRole('row', { name: /1984/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Edit' }))

    expect(reset).toHaveBeenCalledTimes(1)
  })
  it('has an Add book link that goes to /books/new', () => {
    renderPage('librarian')

    const link = screen.getByRole('link', { name: 'Add book' })
    expect(link).toHaveAttribute('href', '/books/new')
  })
})
