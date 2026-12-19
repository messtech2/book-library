import { useMyLoans } from '../hooks/useMyLoans'
import { Link } from 'react-router'
import { useReturnBook } from '../hooks/useReturnBook'


export default function MyLoanPage() {
  const { loans, loading, error, reload } = useMyLoans()
  const returnBookMutation = useReturnBook()


const handleReturn = (loanId: string) => {
  if (!window.confirm('Return this book?')) return
  returnBookMutation.mutate(loanId)
}

  return (
    <div>
        <h1>My Loans</h1>
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error.message}</p>}
      <button onClick={reload}>Reload</button>
      {loans.length > 0 ? (
        <ul>
          {loans.map((loan) => (
            <li key={loan.id}>
              <p>Book: {loan.book.title} by {loan.book.author}</p>
              <p>Borrowed: {new Date(loan.borrowedAt).toLocaleDateString('fi-FI')}</p>
              <p>Due: {new Date(loan.dueAt).toLocaleDateString('fi-FI')}</p>
              {loan.returnedAt && <p>Returned: {new Date(loan.returnedAt).toLocaleDateString('fi-FI')}</p>}
              <Link to={`/books/${loan.book.id}`}>View Book Details</Link>
               {!loan.returnedAt && (
                <button type="button" onClick={() => handleReturn(loan.id)} disabled={returnBookMutation.isPending}>
                    {returnBookMutation.isPending ? 'Returning...' : 'Return Book'}
                </button>
                )}

            </li>
          ))}
        </ul>
      ) : (
<div>
        <p>No loans found.</p>
</div>
      )}
      {returnBookMutation.isError && (
     <p className="error" role="alert">{returnBookMutation.error.message}</p>
)}
    </div>
  )
}
