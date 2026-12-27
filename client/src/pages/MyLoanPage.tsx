import { useMyLoans } from '../hooks/useMyLoans'
import { Link } from 'react-router'
import { useReturnBook } from '../hooks/useReturnBook'
import { coverGradient } from '../utils/coverGradient'

export default function MyLoanPage() {
  const { loans, loading, error, reload } = useMyLoans()
  const returnBookMutation = useReturnBook()

  const handleReturn = (loanId: string) => {
    if (!window.confirm('Return this book?')) return
    returnBookMutation.mutate(loanId)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-4xl font-semibold text-ink">
          My Loans
        </h1>
        <button
          onClick={reload}
          className="h-10 rounded-full border border-slate px-5 text-sm bg-transparent font-semibold text-slate hover:bg-paper"
        >
          Reload
        </button>
      </div>

      {loading && <p className="text-muted">Loading...</p>}
      {error && <p className="text-rose">Error: {error.message}</p>}

      {loans.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {loans.map((loan) => (
            <li
              key={loan.id}
              className="flex flex-wrap items-center gap-5 rounded-3xl border border-line bg-surface p-5"
            >
              <div
                aria-hidden="true"
                className="h-20 w-14 shrink-0 rounded-l-md rounded-r-xl"
                style={{ background: coverGradient(loan.book.title) }}
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">
                  Book: {loan.book.title} by {loan.book.author}
                </p>
                <p className="text-sm text-muted">
                  Borrowed:{' '}
                  {new Date(loan.borrowedAt).toLocaleDateString('fi-FI')}
                </p>
                <p className="text-sm text-muted">
                  Due: {new Date(loan.dueAt).toLocaleDateString('fi-FI')}
                </p>
                {loan.returnedAt && (
                  <p className="text-sm text-muted">
                    Returned:{' '}
                    {new Date(loan.returnedAt).toLocaleDateString('fi-FI')}
                  </p>
                )}
                <Link
                  to={`/books/${loan.book.id}`}
                  className="mt-1 inline-block text-sm font-semibold text-rose hover:underline"
                >
                  View Book Details
                </Link>
              </div>
              {!loan.returnedAt && (
                <button
                  type="button"
                  onClick={() => handleReturn(loan.id)}
                  disabled={returnBookMutation.isPending}
                  className="h-10 rounded-full bg-slate px-5 text-sm font-semibold text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {returnBookMutation.isPending
                    ? 'Returning...'
                    : 'Return Book'}
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-3xl border border-dashed border-line p-8 text-center text-muted">
          <p>No loans found.</p>
        </div>
      )}

      {returnBookMutation.isError && (
        <p className="mt-4 text-sm text-rose" role="alert">
          {returnBookMutation.error.message}
        </p>
      )}
    </div>
  )
}
