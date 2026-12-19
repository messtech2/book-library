import { Link,  } from 'react-router'
import type { Book } from '../types/book'


type BookCardProps = {
  book: Book
}

export default function BookCard({ book }: BookCardProps) {
  const { title, author, genre, publishedYear, copies } = book

  return (
    <article className="book-card">
      <div className="book-card-content">
        <h2 className="book-title"><Link to={`/books/${book.id}`} >{title}</Link></h2>
        <div className="book-details">
          <p>{author}</p>
          <p>{genre}</p>
          <p>{publishedYear}</p>
          <p>{copies > 0 ? 'Available' : 'Checked out'}</p>
        </div>
      </div>
    </article>
  )
}
