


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
    <div className="search-bar">
      <label htmlFor="book-search">Search</label>
      <input
        id="book-search"
        type="search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />

      <label htmlFor="only-available">Only available</label>
      <input
        id="only-available"
        type="checkbox"
        checked={onlyAvailable}
        onChange={(e) => {
          onOnlyAvailableChange(e.target.checked)
        }}


      />
      <label htmlFor="genre-filter">Genre</label>
        <select id="genre-filter" value={genre} onChange={(e) => onGenreChange(e.target.value)}>
          <option value="">All genres</option>
          {genres.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
    </div>
  )
}
