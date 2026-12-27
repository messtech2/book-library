type SearchBarProps = {
  query: string
  genre: string
  genres: string[]
  onQueryChange: (value: string) => void
  onGenreChange: (value: string) => void
  onlyAvailable: boolean
  onOnlyAvailableChange: (value: boolean) => void
}

export default function SearchBar({
  query,
  genre,
  genres,
  onQueryChange,
  onGenreChange,
  onlyAvailable,
  onOnlyAvailableChange,
}: SearchBarProps) {
  return (
    <div className="mb-4 flex flex-col gap-4">
      <div>
        <label htmlFor="book-search" className="sr-only">
          Search
        </label>
        <input
          id="book-search"
          type="search"
          placeholder="Search by title or author"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="w-full rounded-full border border-line bg-surface px-5 py-3 text-ink placeholder:text-muted focus:border-slate focus:outline-none focus:ring-2 focus:ring-slate/20"
        />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2">
          <input
            id="only-available"
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => onOnlyAvailableChange(e.target.checked)}
            className="h-4 w-4 accent-slate"
          />
          <label htmlFor="only-available" className="text-sm text-ink">
            Only available
          </label>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="genre-filter" className="text-sm text-ink">
            Genre
          </label>
          <select
            id="genre-filter"
            value={genre}
            onChange={(e) => onGenreChange(e.target.value)}
            className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink"
          >
            <option value="">All genres</option>
            {genres.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
