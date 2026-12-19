import React from 'react'

export type NewBook = {
    title: string;
    author: string;
    isbn?: string;
    genre?: string;
    publishedYear: number;
    available: boolean;
    copies?: number;
}


type BookFormProps = {
  initialValues?: NewBook;
  onSubmit: (data: NewBook) => void;
  isPending: boolean;
  errorMessage?: string;
  submitLabel: string;
};

export default function BookForm({ initialValues, onSubmit, isPending, errorMessage, submitLabel }: BookFormProps) {

   const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit({
      title: formData.get('title') as string,
      author: formData.get('author') as string,
      publishedYear: Number(formData.get('publishedYear')),
      genre: (formData.get('genre') as string) || undefined,
      isbn: (formData.get('isbn') as string) || undefined,
      available: formData.get('available') === 'on',
    });

   };


 
   

  return (
    <>
    
    <div className="login-form">
      
        
        
        <form onSubmit={handleSubmit} className="form-field">
          <div className="form-group">
            <label htmlFor="title" >Title</label>
            <input type="text" name="title" id="title" defaultValue={initialValues?.title} required className="firstName-input" />
          </div>
          <div className="form-group">
            <label htmlFor="author" >Author</label>
            <input type="text" name="author" id="author" defaultValue={initialValues?.author} required className="lastName-input" />
          </div>
          <div className="form-group">
            <label htmlFor="publishedYear" className="">published Year</label>
            <input type="number" name="publishedYear" defaultValue={initialValues?.publishedYear} id="publishedYear" required className="email-input" />
          </div>
          <div className="form-group">
            <label htmlFor="genre" className="">Genre</label>
            <input type="text" name="genre" id="genre"  defaultValue={initialValues?.genre}  className="pass-input" />
          </div>
          <div className="form-group">
            <label htmlFor="isbn" className="">Isbn</label>
            <input type="text" name="isbn" id="isbn"  defaultValue={initialValues?.isbn}  className="pass-input" />
          </div>
          <div className="form-group">
            <label htmlFor="available" className="">Available</label>
            <input type="checkbox" name="available" id="available" defaultChecked={initialValues?.available ?? true}  className="pass-input" />
          </div>

          <button type="submit" disabled={isPending} className="register-button">
  {isPending ? 'Saving...' : submitLabel}
</button>
        </form>
        {
          errorMessage && <p className="form-error">{errorMessage}</p>
        }
      
    </div>


    </>
    
  )

}
