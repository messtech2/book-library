import { useAddBook } from '../hooks/useAddBook';
import { useMe } from '../hooks/useMe';
import {  useNavigate } from 'react-router';
import { useEffect} from 'react';
import BookForm from '../components/BookForm'


export default function AddBookPage () {

  const addBookMutation = useAddBook();
  const { user, loading } = useMe();
  const navigate = useNavigate();


   

   useEffect(() => {
  if (!loading && user?.role !== 'admin' && user?.role !== 'librarian') {
    navigate('/');
  }
}, [user, loading, navigate]);
   

  return (
    <>
    
   <h2>Add book</h2>
<BookForm
  onSubmit={(data) => addBookMutation.mutate(data, { onSuccess: () => navigate('/') })}
  isPending={addBookMutation.isPending}
  errorMessage={addBookMutation.error?.message}
  submitLabel="Add book"
/>


    </>
    
  )

}
