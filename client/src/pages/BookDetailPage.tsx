import { Link,  useParams } from 'react-router'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe';
import { useDeleteBook } from '../hooks/useDeleteBook';
import {  useNavigate } from 'react-router';

export default function BookDetailPage() {
  const { id } = useParams()
  const { books, loading, error, reload } = useBooks()
  const book = books.find((b) => b.id === id)
  const deleteBookMutation = useDeleteBook();

  const { user } = useMe();
  const navigate = useNavigate();
  


 const handleDelete = () => {
  if (!book) return;
  if (!window.confirm('Delete this book?')) return;
  deleteBookMutation.mutate(book.id, { onSuccess: () => navigate('/') });

};


  return (
    <div>
      <Link to='/'>Back to library</Link>

      {loading && <p>Loading...</p>}

      {book && (
        <article>
          <h1 className="book-title">{book.title}</h1>
          <div className="book-details">
            <p>Author: {book.author}</p>
            <p>ISBN: {book.isbn}</p>
            <p>Genre: {book.genre}</p>
            <p>Published: {book.publishedYear}</p>
            <p>Status: {book.available ? 'Available' : 'Checked out'}</p>
          </div>

          {user?.role === 'admin' && (
  <button type="button" onClick={handleDelete} disabled={deleteBookMutation.isPending} className="register-button">
    {deleteBookMutation.isPending ? 'Deleting...' : 'Delete book'}
  </button>
)}
          {
          (user?.role === 'admin' || user?.role === 'librarian') && (
  <Link to={`/books/${book.id}/edit`} className="register-button">
    Edit book
  </Link>
)}


        </article>
      )}

      {!book && error && (
        <div>
          <p>{error.message}</p>
          <button onClick={reload}>Retry</button>
        </div>
      )}

      {!book && !loading && !error && <p>Book not found</p>}
    </div>
  )
}
