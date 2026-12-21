import { useEffect, useState } from 'react'
import BookForm from '../components/BookForm'
import { useUpdateBook } from '../hooks/useUpdateBook'
import type { Book, NewBook } from '../types/book'
import { useNavigate } from 'react-router'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe'
import { useDeleteBook } from '../hooks/useDeleteBook.ts'


export default function AdminBooksPage() {
const [editingBook, setEditingBook] = useState<Book | null>(null)
  const { books } = useBooks()
  const { user, loading } = useMe()
  const navigate = useNavigate()
  const updateBookMutation = useUpdateBook()
  const deleteBookMutation = useDeleteBook()    

const handleSave = (data: NewBook) => {
    if (editingBook) {
      updateBookMutation.mutate({ id: editingBook.id, data }, { onSuccess: () => setEditingBook(null) })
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
    <>
      <h2>Manage books</h2>
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Genre</th>
            <th>Copies</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <tr key={book.id}>
              <td>{book.title}</td>
              <td>{book.author}</td>
              <td>{book.genre}</td>
              <td>{book.copies}</td>
                <td>
              <button type="button" onClick={() => handleEdit(book)}>Edit</button>
                </td>
              <td>
                {user?.role === 'admin' && (
                    <button type="button" onClick={() => handleDelete(book.id)} disabled={deleteBookMutation.isPending}>
                    Delete
                    </button>
                )}
                </td>

            </tr>
          ))}
        </tbody>
      </table>
    {deleteBookMutation.isError && (
  <p className="error" role="alert">{deleteBookMutation.error.message}</p>

)}
    {editingBook && (
  <div className="modal-overlay">
    <div className="modal" role="dialog" aria-label="Edit book">
      <h3>Edit book</h3>
      <BookForm
        initialValues={editingBook}
        onSubmit={handleSave}
        isPending={updateBookMutation.isPending}
        errorMessage={updateBookMutation.error?.message}
        submitLabel="Save changes"
      />
      <button type="button" onClick={() => setEditingBook(null)}>Cancel</button>
    </div>
  </div>
)}
    </>
  )
}