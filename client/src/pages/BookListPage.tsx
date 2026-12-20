import { useSearchParams } from 'react-router'
import SearchBar from '../components/SearchBar'
import BookCard from '../components/BookCard'
import { useBooks } from '../hooks/useBooks'

export default function BookListPage() {

    const { books, loading, error, reload } = useBooks()
    const [searchParams, setSearchParams] = useSearchParams()
    const query = searchParams.get('q') ?? ''

      const genre = searchParams.get('genre') ?? ''


    
    const onlyAvailable = searchParams.get('onlyAvailable') === 'true'
    const normalizedQuery = query.trim().toLowerCase()

 const genres: string[] = []
  books.forEach((book) => {
    if (book.genre && !genres.includes(book.genre)) {
      genres.push(book.genre)
    }
  })
  genres.sort()

  const visibleBooks = books.filter((book) => {
    const matchesQuery =
      book.title.toLowerCase().includes(normalizedQuery) ||
      book.author.toLowerCase().includes(normalizedQuery)
    const matchesAvailability = !onlyAvailable || book.copies > 0
    const matchesGenre = !genre || book.genre === genre
    return matchesQuery && matchesAvailability && matchesGenre
  })

const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)  
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)                              
    }
    setSearchParams(next, { replace: true })
  }

  const isEmpty = !loading && !error && books.length === 0
  const noMatches = books.length > 0 && visibleBooks.length === 0
  
  return (
    <div>
  <SearchBar
        query={query}
        genre={genre}
        genres={genres}
        onGenreChange={(value) => updateParam('genre', value)}
        onlyAvailable={onlyAvailable}
        onQueryChange={(value) => updateParam('q', value)}
        onOnlyAvailableChange={(checked) =>  updateParam('onlyAvailable', checked ? 'true' : '') }

      />

      {loading && <p>Loading...</p>}

      {error && (
        <div>
          <p>{error.message}</p>
          <button onClick={reload}>Retry</button>
        </div>
      )}

      {isEmpty && <p>No books yet.</p>}

      {noMatches && <p>No books match "{query}"</p>}

      {visibleBooks.length > 0 && (
        <div className="book-list">
          {visibleBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}

    </div>
  )
}
