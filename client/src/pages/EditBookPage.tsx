import { useEffect } from 'react';
import BookForm from '../components/BookForm'
import { useNavigate, useParams } from 'react-router'
import { useUpdateBook } from '../hooks/useUpdateBook'
import { useBooks } from '../hooks/useBooks';
import { useMe } from '../hooks/useMe';


export default function EditBookPage() {
      const updateBookMutation = useUpdateBook();
      const navigate = useNavigate();
      const {id} = useParams();
      const { books, loading: booksLoading,error, reload } = useBooks()
      const { user, loading: userLoading } = useMe()
      const book = books.find((b) => b.id === id)

    
  useEffect(() => {
  if (!userLoading && user?.role !== 'admin' && user?.role !== 'librarian') {
    navigate('/');
  }
}, [user, userLoading, navigate]);

  return (
    <>
    
    <h2>Edit book</h2>
    {!book && !booksLoading && !userLoading && !error && <p>Book not found</p>}
    {!book && error && (
  <div>
    <p>{error.message}</p>
    <button onClick={reload}>Retry</button>
  </div>
)}
     {booksLoading && <p>Loading...</p>}
    
    { book && 
<BookForm
  initialValues={book}
  onSubmit={(data) => updateBookMutation.mutate({ id: book.id, data }, { onSuccess: () => navigate(`/books/${book.id}`) })}
  isPending={updateBookMutation.isPending}
  errorMessage={updateBookMutation.error?.message}
  submitLabel="Save changes"
/>
    
    }

</>
  )
}
