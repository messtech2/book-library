import { Link, useParams } from 'react-router'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe'
import { useDeleteBook } from '../hooks/useDeleteBook'
import { useNavigate } from 'react-router'
import { useBorrowBook } from '../hooks/useBorrowBook'
import { coverGradient } from '../utils/coverGradient'

export default function BookDetailPage() {
  const { id } = useParams()
  const { books, loading, error, reload } = useBooks()
  const book = books.find((b) => b.id === id)
  const deleteBookMutation = useDeleteBook()
  const borrowBookMutation = useBorrowBook()

  const { user } = useMe()
  const navigate = useNavigate()
  const copiesAvailable = book?.copies ?? 0

  const handleDelete = () => {
    if (!book) return
    if (!window.confirm('Delete this book?')) return
    deleteBookMutation.mutate(book.id, { onSuccess: () => navigate('/') })
  }

  const handleBorrow = () => {
    if (!book) return
    if (!window.confirm('Borrow this book?')) return
    borrowBookMutation.mutate(book.id)
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        to="/"
        className="mb-8 inline-block font-semibold text-rose hover:underline"
      >
        <span aria-hidden="true">←</span> Back to library
      </Link>

      {loading && <p className="text-muted">Loading...</p>}

      {book && (
        <article className="flex flex-wrap items-start gap-10 lg:gap-14">
          <div
            aria-hidden="true"
            className="grid aspect-[3/4] w-full max-w-[300px] grid-rows-[1fr_auto_1fr] rounded-l-md rounded-r-2xl p-6 text-left text-white shadow-xl"
            style={{ background: coverGradient(book.title) }}
          >
            <div className="h-0.5 w-11 bg-white/70" />
            <p className="font-heading text-4xl font-semibold leading-tight">
              {book.title}
            </p>
            <p className="self-end text-xs font-medium uppercase tracking-widest">
              {book.author}
            </p>
          </div>

          <div className="min-w-0 flex-1 basis-80">
            <h1 className="mb-1 font-heading text-4xl font-medium leading-tight text-ink lg:text-5xl">
              {book.title}
            </h1>
            <p className="mb-7 text-lg italic text-muted">{book.author}</p>

            <dl className="mb-8 grid max-w-md grid-cols-[120px_1fr] items-center gap-x-4 gap-y-3 text-sm">
              <dt className="text-muted">Genre</dt>
              <dd className="font-medium">{book.genre}</dd>
              <dt className="text-muted">Published</dt>
              <dd className="font-medium">{book.publishedYear}</dd>
              <dt className="text-muted">ISBN</dt>
              <dd className="font-medium">{book.isbn}</dd>
              <dt className="text-muted">Copies</dt>
              <dd className="font-medium">{copiesAvailable}</dd>
              <dt className="text-muted">Status</dt>
              <dd>
                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                    copiesAvailable > 0
                      ? 'bg-slate text-white'
                      : 'border border-line text-muted'
                  }`}
                >
                  {copiesAvailable > 0 ? 'Available' : 'Checked out'}
                </span>
              </dd>
            </dl>

            <div className="mb-4 flex flex-wrap gap-3">
              {user?.role === 'member' && (
                <button
                  type="button"
                  disabled={
                    copiesAvailable <= 0 || borrowBookMutation.isPending
                  }
                  onClick={handleBorrow}
                  className="h-12 rounded-full bg-slate px-7 font-semibold text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {borrowBookMutation.isPending ? 'Borrowing...' : 'Borrow'}
                </button>
              )}
              {(user?.role === 'admin' || user?.role === 'librarian') && (
                <Link
                  to={`/books/${book.id}/edit`}
                  className="inline-flex h-12 items-center rounded-full bg-slate px-7 font-semibold text-white hover:bg-ink"
                >
                  Edit book
                </Link>
              )}
              {user?.role === 'admin' && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleteBookMutation.isPending}
                  className="h-12 rounded-full border border-rose px-7 font-semibold text-rose bg-transparent hover:bg-rose/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleteBookMutation.isPending ? 'Deleting...' : 'Delete book'}
                </button>
              )}
            </div>

            {borrowBookMutation.isSuccess && (
              <p className="text-sm text-slate" role="alert">
                Book borrowed successfully!
              </p>
            )}

            {borrowBookMutation.isError && (
              <p className="text-sm text-rose" role="alert">
                {borrowBookMutation.error.message}
              </p>
            )}
          </div>
        </article>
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

      {!book && !loading && !error && (
        <p className="text-muted">Book not found</p>
      )}
    </div>
  )
}
