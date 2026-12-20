import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe'


export default function AdminBooksPage() {
  const { books } = useBooks()
  const { user, loading } = useMe()
  const navigate = useNavigate()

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
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <tr key={book.id}>
              <td>{book.title}</td>
              <td>{book.author}</td>
              <td>{book.genre}</td>
              <td>{book.copies}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}