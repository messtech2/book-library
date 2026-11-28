import React from 'react'
import { useAddBook } from '../hooks/useAddBook';
import { useMe } from '../hooks/useMe';
import {  useNavigate } from 'react-router';
import { useEffect} from 'react';


export default function AddBookPage () {

  const addBookMutation = useAddBook();
  const { user, loading } = useMe();
  const navigate = useNavigate();


    const onSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const title = formData.get('title') as string;
        const author = formData.get('author') as string;
        const publishedYear = Number(formData.get('publishedYear')) ;
        const genre = (formData.get('genre') as string) || undefined;
        const isbn = (formData.get('genre') as string) || undefined;
        const available = formData.get('available') === 'on' ;
        addBookMutation.mutate(
          { title, author, publishedYear, isbn, genre, available },
          { onSuccess: () => navigate('/') },
        );
    };


   useEffect(() => {
  if (!loading && user?.role !== 'admin' && user?.role !== 'librarian') {
    navigate('/');
  }
}, [user, loading, navigate]);
   

  return (
    <>
    
    <div className="login-form">
      
        <h2>Add Book</h2>
        
        <form onSubmit={onSubmit} className="form-field">
          <div className="form-group">
            <label htmlFor="title" >Title</label>
            <input type="text" name="title" id="title" required className="firstName-input" />
          </div>
          <div className="form-group">
            <label htmlFor="author" >Author</label>
            <input type="text" name="author" id="author" required className="lastName-input" />
          </div>
          <div className="form-group">
            <label htmlFor="publishedYear" className="">published Year</label>
            <input type="number" name="publishedYear" id="publishedYear" required className="email-input" />
          </div>
          <div className="form-group">
            <label htmlFor="genre" className="">Genre</label>
            <input type="text" name="genre" id="genre"   className="pass-input" />
          </div>
          <div className="form-group">
            <label htmlFor="isbn" className="">Isbn</label>
            <input type="text" name="isbn" id="isbn"   className="pass-input" />
          </div>
          <div className="form-group">
            <label htmlFor="available" className="">Available</label>
            <input type="checkbox" name="available" id="available"   className="pass-input" />
          </div>

          <button type="submit" disabled={addBookMutation.isPending} className="register-button">
  {addBookMutation.isPending ? 'Adding...' : 'Add Book'}
</button>
        </form>
        {addBookMutation.isError && (
          <p className="form-error">{(addBookMutation.error).message}</p>
        )}
      
    </div>


    </>
    
  )

}
