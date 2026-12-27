import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import BookListPage from './BookListPage'
import { useBooks } from '../hooks/useBooks'
import userEvent from '@testing-library/user-event'

vi.mock('../hooks/useBooks')

const mockUseBooks = (overrides: Partial<ReturnType<typeof useBooks>> = {}) => {
  vi.mocked(useBooks).mockReturnValue({
    books: [],
    loading: false,
    error: null,
    reload: vi.fn(),
    ...overrides,
  })
}

describe('BookListPage', () => {
  it('genre: choosing a genre shows only the books of that genre', async () => {
    mockUseBooks({
      books: [
        {
          id: '1',
          title: '1984',
          author: 'George Orwell',
          genre: 'Dystopian',
          publishedYear: 1949,
          copies: 1,
        },
        {
          id: '2',
          title: 'The Hobbit',
          author: 'J.R.R. Tolkien',
          genre: 'Fantasy',
          publishedYear: 1937,
          copies: 1,
        },
      ],
    })

    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>,
    )

    await user.selectOptions(screen.getByLabelText('Genre'), 'Fantasy')

    expect(screen.getByRole('link', { name: 'The Hobbit' })).toBeInTheDocument()
    expect(screen.queryByText('1984')).not.toBeInTheDocument()
  })

  it('genre: the dropdown lists All genres and each genre once, in alphabetical order', () => {
    mockUseBooks({
      books: [
        {
          id: '1',
          title: 'The Hobbit',
          author: 'J.R.R. Tolkien',
          genre: 'Fantasy',
          publishedYear: 1937,
          copies: 1,
        },
        {
          id: '2',
          title: '1984',
          author: 'George Orwell',
          genre: 'Dystopian',
          publishedYear: 1949,
          copies: 1,
        },
        {
          id: '3',
          title: 'Dune',
          author: 'Frank Herbert',
          genre: 'Fantasy',
          publishedYear: 1965,
          copies: 1,
        },
        {
          id: '4',
          title: 'Untitled',
          author: 'Unknown',
          publishedYear: 2000,
          copies: 1,
        },
      ],
    })

    render(
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>,
    )

    const options = screen
      .getAllByRole('option')
      .map((option) => option.textContent)

    expect(options).toEqual(['All genres', 'Dystopian', 'Fantasy'])
  })

  it('Copies: keeps books that have copies and hides books with none, whatever the available flag says', async () => {
    mockUseBooks({
      books: [
        {
          id: '1',
          title: '1984',
          author: 'George Orwell',
          isbn: '9780451524935',
          genre: 'Dystopian',
          publishedYear: 1949,
          copies: 0,
        },
        {
          id: '2',
          title: 'The Hobbit',
          author: 'J.R.R. Tolkien',
          isbn: '9780547928227',
          genre: 'Fantasy',
          publishedYear: 1937,
          copies: 2,
        },
      ],
    })

    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>,
    )

    await user.click(screen.getByLabelText('Only available'))

    expect(screen.getByRole('link', { name: 'The Hobbit' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: '1984' })).not.toBeInTheDocument()
  })

  it('shows Loading... while loading', () => {
    mockUseBooks({ loading: true })
    render(
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })
  it('error: shows the error message and a Retry button, and clicking it calls reload once', async () => {
    const reload = vi.fn()

    mockUseBooks({ error: new Error('Failed to fetch books'), reload })

    render(
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>,
    )
    //simulate a user clicking the Retry button
    const user = userEvent.setup()

    expect(screen.getByText('Failed to fetch books')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(reload).toHaveBeenCalledTimes(1)
  })
  it('empty: shows “No books yet” when the book list is empty', () => {
    mockUseBooks({ books: [] })
    render(
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('No books yet.')).toBeInTheDocument()
  })
  it('search: with three books, typing “orwell” in the search box leaves only the matching book on the page', async () => {
    mockUseBooks({
      books: [
        {
          id: '1',
          title: '1984',
          author: 'George Orwell',
          isbn: '9780451524935',
          genre: 'Dystopian',
          publishedYear: 1949,
          copies: 0,
        },
        {
          id: '2',
          title: 'Pride and Prejudice',
          author: 'Jane Austen',
          isbn: '9780141439518',
          genre: 'Romance',
          publishedYear: 1813,
          copies: 1,
        },
        {
          id: '3',
          title: 'The Hobbit',
          author: 'J.R.R. Tolkien',
          isbn: '9780547928227',
          genre: 'Fantasy',
          publishedYear: 1937,
          copies: 1,
        },
      ],
    })

    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>,
    )
    await user.type(screen.getByLabelText('Search'), 'orwell')

    expect(screen.getByRole('link', { name: '1984' })).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'The Hobbit' }),
    ).not.toBeInTheDocument()
  })
  it('shows the Library heading', () => {
    mockUseBooks({ books: [] })
    render(
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Library' })).toBeInTheDocument()
  })

  it('shows how many titles are listed', () => {
    mockUseBooks({
      books: [
        {
          id: '1',
          title: '1984',
          author: 'George Orwell',
          isbn: '9780451524935',
          genre: 'Dystopian',
          publishedYear: 1949,
          copies: 0,
        },
        {
          id: '2',
          title: 'Pride and Prejudice',
          author: 'Jane Austen',
          isbn: '9780141439518',
          genre: 'Romance',
          publishedYear: 1813,
          copies: 1,
        },
        {
          id: '3',
          title: 'The Hobbit',
          author: 'J.R.R. Tolkien',
          isbn: '9780547928227',
          genre: 'Fantasy',
          publishedYear: 1937,
          copies: 1,
        },
      ],
    })
    render(
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('3 titles')).toBeInTheDocument()
  })
  it('says 1 title in the singular', () => {
    mockUseBooks({
      books: [
        {
          id: '1',
          title: '1984',
          author: 'George Orwell',
          isbn: '9780451524935',
          genre: 'Dystopian',
          publishedYear: 1949,
          copies: 0,
        },
      ],
    })
    render(
      <MemoryRouter>
        <BookListPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('1 title')).toBeInTheDocument()
  })
  it('updates the count when the filters hide books', () => {
    mockUseBooks({
      books: [
        {
          id: '1',
          title: '1984',
          author: 'George Orwell',
          isbn: '9780451524935',
          genre: 'Dystopian',
          publishedYear: 1949,
          copies: 0,
        },
        {
          id: '2',
          title: 'Pride and Prejudice',
          author: 'Jane Austen',
          isbn: '9780141439518',
          genre: 'Romance',
          publishedYear: 1813,
          copies: 1,
        },
      ],
    })
    render(
      <MemoryRouter initialEntries={['/?q=orwell']}>
        <BookListPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('1 title')).toBeInTheDocument()
  })
})
