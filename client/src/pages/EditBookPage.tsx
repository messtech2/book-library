import { useEffect } from 'react'
import BookForm from '../components/BookForm'
import { useNavigate, useParams } from 'react-router'
import { useUpdateBook } from '../hooks/useUpdateBook'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe'

export default function EditBookPage() {
  const updateBookMutation = useUpdateBook()
  const navigate = useNavigate()
  const { id } = useParams()
  const { books, loading: booksLoading, error, reload } = useBooks()
  const { user, loading: userLoading } = useMe()
  const book = books.find((b) => b.id === id)

  useEffect(() => {
    if (!userLoading && user?.role !== 'admin' && user?.role !== 'librarian') {
      navigate('/')
    }
  }, [user, userLoading, navigate])

  return (
    <div className="max-w-md">
      <h1 className="mb-6 font-heading text-4xl font-medium text-ink lg:text-5xl">
        Edit book
      </h1>
      {!book && !booksLoading && !userLoading && !error && (
        <p className="text-muted">Book not found</p>
      )}
      {!book && error && (
        <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
          <p className="text-ink">{error.message}</p>
          <button
            onClick={reload}
            className="rounded-full bg-slate px-4 py-2 text-sm text-white"
          >
            Retry
          </button>
        </div>
      )}
      {booksLoading && <p className="text-muted">Loading...</p>}
      {book && (
        <div className="rounded-3xl border border-line bg-surface p-7">
          <BookForm
            initialValues={book}
            onSubmit={(data) =>
              updateBookMutation.mutate(
                { id: book.id, data },
                { onSuccess: () => navigate(`/books/${book.id}`) },
              )
            }
            onCancel={() => navigate(`/books/${book.id}`)}
            isPending={updateBookMutation.isPending}
            errorMessage={updateBookMutation.error?.message}
            submitLabel="Save changes"
          />
        </div>
      )}
    </div>
  )
}
