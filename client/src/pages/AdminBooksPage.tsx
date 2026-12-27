import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import BookForm from '../components/BookForm'
import { useUpdateBook } from '../hooks/useUpdateBook'
import type { Book, NewBook } from '../types/book'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe'
import { useDeleteBook } from '../hooks/useDeleteBook.ts'
import Modal from '../components/Modal.tsx'

export default function AdminBooksPage() {
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const { books } = useBooks()
  const { user, loading } = useMe()
  const navigate = useNavigate()
  const updateBookMutation = useUpdateBook()
  const deleteBookMutation = useDeleteBook()

  const handleSave = (data: NewBook) => {
    if (editingBook) {
      updateBookMutation.mutate(
        { id: editingBook.id, data },
        { onSuccess: () => setEditingBook(null) },
      )
    }
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this book?')) {
      deleteBookMutation.mutate(id)
    }
  }

  const handleEdit = (book: Book) => {
    updateBookMutation.reset()
    setEditingBook(book)
  }

  const isStaff = user?.role === 'admin' || user?.role === 'librarian'

  useEffect(() => {
    if (!loading && !isStaff) {
      navigate('/')
    }
  }, [loading, isStaff, navigate])

  if (!isStaff) {
    return null
  }

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 font-heading text-4xl font-semibold text-ink">
        Manage books
      </h1>

      <div className="overflow-x-auto rounded-3xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-muted">
            <tr>
              <th scope="col" className="px-5 py-4 font-medium">
                Title
              </th>
              <th scope="col" className="px-5 py-4 font-medium">
                Author
              </th>
              <th scope="col" className="px-5 py-4 font-medium">
                Genre
              </th>
              <th scope="col" className="px-5 py-4 font-medium">
                Copies
              </th>
              <th scope="col" className="px-5 py-4 font-medium">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {books.map((book) => (
              <tr key={book.id} className="hover:bg-paper/60">
                <td className="px-5 py-4 font-medium text-ink">{book.title}</td>
                <td className="px-5 py-4 text-muted">{book.author}</td>
                <td className="px-5 py-4 text-muted">{book.genre}</td>
                <td className="px-5 py-4 text-muted">{book.copies}</td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(book)}
                      className="h-9 rounded-full bg-slate px-4 text-sm font-semibold text-white hover:bg-ink"
                    >
                      Edit
                    </button>
                    {user?.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleDelete(book.id)}
                        disabled={deleteBookMutation.isPending}
                        className="h-9 rounded-full border border-rose px-4 text-sm font-semibold bg-transparent text-rose hover:bg-rose/10 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {deleteBookMutation.isError && (
        <p className="mt-4 text-sm text-rose" role="alert">
          {deleteBookMutation.error.message}
        </p>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/books/new"
          className="inline-flex h-12 items-center rounded-full bg-slate px-7 font-semibold text-white hover:bg-ink"
        >
          Add book
        </Link>
      </div>

      {editingBook && (
        <Modal title="Edit book" onClose={() => setEditingBook(null)}>
          <BookForm
            initialValues={editingBook}
            onSubmit={handleSave}
            onCancel={() => setEditingBook(null)}
            isPending={updateBookMutation.isPending}
            errorMessage={updateBookMutation.error?.message}
            submitLabel="Save changes"
          />
        </Modal>
      )}
    </div>
  )
}
