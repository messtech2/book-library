import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { useReturnBook } from '../hooks/useReturnBook'
import type { Loan } from '../types/loan'
import MyLoanPage from './MyLoanPage'
import { useMyLoans } from '../hooks/useMyLoans'
import { userEvent } from '@testing-library/user-event'

vi.mock('../hooks/useReturnBook')
vi.mock('../hooks/useMyLoans')

type Options = {
  loans?: Loan[]
  returnBook?: Record<string, unknown>
}

const renderPage = ({ loans = [], returnBook = {} }: Options = {}) => {
  vi.mocked(useReturnBook).mockReturnValue({
    mutate: vi.fn(),
    loans,
    loading: false,
    isPending: false,
    isError: false,
    reload: vi.fn(),
    error: null,
    ...returnBook,
  } as unknown as ReturnType<typeof useReturnBook>)

  vi.mocked(useMyLoans).mockReturnValue({
    loans,
    loading: false,
    error: null,
    reload: vi.fn(),
  } as unknown as ReturnType<typeof useMyLoans>)
}

const makeLoan = (overrides: Partial<Loan> = {}): Loan => ({
  id: 'loan-1',
  user: 'user-1',
  book: { id: 'book-1', title: 'The Hobbit v2', author: 'J.R.R. Tolkien' },
  borrowedAt: '2026-12-14T10:00:00.000Z',
  dueAt: '2027-01-13T10:00:00.000Z',
  ...overrides,
})

describe('MyLoanPage', () => {
  it('shows the title and author of each loan', () => {
    renderPage({ loans: [makeLoan()] })

    render(
      <MemoryRouter>
        <MyLoanPage />
      </MemoryRouter>,
    )

    expect(screen.getByText(/The Hobbit v2/)).toBeInTheDocument()
    expect(screen.getByText(/J\.R\.R\. Tolkien/)).toBeInTheDocument()
  })

  it('shows a Return button only for loans that are not returned yet', () => {
    renderPage({
      loans: [
        makeLoan(),
        makeLoan({ id: 'loan-2', returnedAt: '2027-01-10T10:00:00.000Z' }),
      ],
    })

    render(
      <MemoryRouter>
        <MyLoanPage />
      </MemoryRouter>,
    )

    expect(screen.getAllByRole('button', { name: 'Return Book' })).toHaveLength(
      1,
    )
  })

  it('shows "No loans found." when there are no loans', () => {
    renderPage({ loans: [] })

    render(
      <MemoryRouter>
        <MyLoanPage />
      </MemoryRouter>,
    )

    expect(screen.getByText(/No loans found/)).toBeInTheDocument()
  })

  it('calls return with the loan id when the Return button is clicked', async () => {
    const returnBookMock = vi.fn()
    renderPage({
      loans: [makeLoan()],
      returnBook: {
        mutate: returnBookMock,
        isPending: false,
        isError: false,
        error: null,
      },
    })

    render(
      <MemoryRouter>
        <MyLoanPage />
      </MemoryRouter>,
    )

    const returnButton = screen.getByRole('button', { name: 'Return Book' })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await userEvent.click(returnButton)

    expect(returnBookMock).toHaveBeenCalledWith('loan-1')
  })
  it('shows the server message when returning fails', () => {
    renderPage({
      loans: [makeLoan()],
      returnBook: {
        isPending: false,
        isError: true,
        error: { message: 'Loan not found' },
      },
    })

    render(
      <MemoryRouter>
        <MyLoanPage />
      </MemoryRouter>,
    )

    expect(screen.getByText(/Loan not found/)).toBeInTheDocument()
  })
})
