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
  const countLabel = `${visibleBooks.length} ${visibleBooks.length === 1 ? 'title' : 'titles'}`

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 font-heading text-4xl font-semibold text-ink">
        Library
      </h1>

      <SearchBar
        query={query}
        genre={genre}
        genres={genres}
        onGenreChange={(value) => updateParam('genre', value)}
        onlyAvailable={onlyAvailable}
        onQueryChange={(value) => updateParam('q', value)}
        onOnlyAvailableChange={(checked) =>
          updateParam('onlyAvailable', checked ? 'true' : '')
        }
      />

      {!loading && !error && (
        <p className="mb-4 text-sm text-muted">{countLabel}</p>
      )}

      {loading && <p className="text-muted">Loading...</p>}

      {error && (
        <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
          <p className="text-ink">{error.message}</p>
          <button
            onClick={reload}
            className="rounded-full bg-slate px-4 py-2 text-sm text-white"
          >
            Retry
          </button>
        </div>
      )}

      {isEmpty && <p className="text-muted">No books yet.</p>}

      {noMatches && <p className="text-muted">No books match "{query}"</p>}

      {visibleBooks.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-6">
          {visibleBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  )
}
