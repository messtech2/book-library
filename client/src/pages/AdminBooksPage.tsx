import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe'
import { useDeleteBook } from '../hooks/useDeleteBook.ts'


export default function AdminBooksPage() {
  const { books } = useBooks()
  const { user, loading } = useMe()
  const navigate = useNavigate()
  const deleteBookMutation = useDeleteBook()    

const handleDelete = (id: string) => {
  if (confirm('Are you sure you want to delete this book?')) {
    deleteBookMutation.mutate(id)
  }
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
    </>
  )
}