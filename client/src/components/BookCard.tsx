import { Link } from 'react-router'
import type { Book } from '../types/book'
import { coverGradient } from '../utils/coverGradient'

type BookCardProps = {
  book: Book
}

export default function BookCard({ book }: BookCardProps) {
  const { title, author, genre, publishedYear, copies } = book

  return (
    <article className="relative flex flex-col  gap-2 rounded-3xl bg-surface p-4 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-md">
      <div
        aria-hidden="true"
        className="grid aspect-[2/3] w-full grid-rows-[1fr_auto_1fr] rounded-l-md rounded-r-xl p-4 text-left text-white"
        style={{ background: coverGradient(title) }}
      >
        <div className="h-0.5 w-8 bg-white/70" />
        <p className="line-clamp-3 font-heading text-base font-semibold leading-tight">
          {title}
        </p>
        <p className="line-clamp-2 self-end text-xs text-white/80">{author}</p>
      </div>
      <h2 className="mt-1 font-heading text-lg font-semibold leading-snug">
        <Link
          to={`/books/${book.id}`}
          className="text-ink after:absolute after:inset-0 hover:text-rose"
        >
          {title}
        </Link>
      </h2>
      <p className="text-sm text-muted">
        <span>{author}</span> <span aria-hidden="true">·</span>{' '}
        <span>{publishedYear}</span>
      </p>
      <p className="text-xs text-muted">{genre}</p>
      <span
        className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
          copies > 0 ? 'bg-slate text-white' : 'border border-line text-muted'
        }`}
      >
        {copies > 0 ? 'Available' : 'Checked out'}
      </span>
    </article>
  )
}
