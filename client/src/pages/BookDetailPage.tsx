import { Link,  useParams } from 'react-router'
import { useBooks } from '../hooks/useBooks'
import { useMe } from '../hooks/useMe';
import { useDeleteBook } from '../hooks/useDeleteBook';
import {  useNavigate } from 'react-router';
import { useBorrowBook } from '../hooks/useBorrowBook';

export default function BookDetailPage() {
  const { id } = useParams()
  const { books, loading, error, reload } = useBooks()
  const book = books.find((b) => b.id === id)
  const deleteBookMutation = useDeleteBook();
  const borrowBookMutation = useBorrowBook();

  const { user } = useMe();
  const navigate = useNavigate();
const copiesAvailable = book?.copies ?? 0;
  


 const handleDelete = () => {
  if (!book) return;
  if (!window.confirm('Delete this book?')) return;
  deleteBookMutation.mutate(book.id, { onSuccess: () => navigate('/') });

};

 const handleBorrow = () => {
  if (!book) return;
  if (!window.confirm('Borrow this book?')) return;
  borrowBookMutation.mutate(book.id);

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
            <p>Copies available: {copiesAvailable > 0  ? copiesAvailable: 'Checked out'}</p>
          </div>
          <div>
          {user?.role === 'member' && (
            <button type="button" disabled={copiesAvailable <= 0 || borrowBookMutation.isPending} onClick={handleBorrow} className="register-button">
              {borrowBookMutation.isPending ? 'Borrowing...' : 'Borrow'}
            </button>
          )}
             </div>
          {borrowBookMutation.isSuccess && (
            <p className="success" role="alert">Book borrowed successfully!</p>
          )}

          {borrowBookMutation.isError && (
            <p className="error" role="alert">{borrowBookMutation.error.message}</p>
          )}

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
