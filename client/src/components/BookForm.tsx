import React from 'react'
import type { NewBook } from '../types/book'
import FormField from './FormField'

type BookFormProps = {
  initialValues?: NewBook
  onSubmit: (data: NewBook) => void
  onCancel?: () => void
  isPending: boolean
  errorMessage?: string
  submitLabel: string
}

export default function BookForm({
  initialValues,
  onSubmit,
  isPending,
  errorMessage,
  submitLabel,
  onCancel,
}: BookFormProps) {
  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    onSubmit({
      title: formData.get('title') as string,
      author: formData.get('author') as string,
      publishedYear: Number(formData.get('publishedYear')),
      genre: (formData.get('genre') as string) || undefined,
      isbn: (formData.get('isbn') as string) || undefined,
      copies: Number(formData.get('copies')),
    })
  }
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <FormField
        name="title"
        label="Title"
        type="text"
        defaultValue={initialValues?.title}
      />
      <FormField
        name="author"
        label="Author"
        type="text"
        defaultValue={initialValues?.author}
      />
      <FormField
        name="publishedYear"
        label="Published year"
        type="number"
        defaultValue={initialValues?.publishedYear}
      />
      <FormField
        name="genre"
        label="Genre"
        type="text"
        defaultValue={initialValues?.genre}
        required={false}
      />
      <FormField
        name="isbn"
        label="ISBN"
        type="text"
        defaultValue={initialValues?.isbn}
        required={false}
      />
      <FormField
        name="copies"
        label="Copies"
        type="number"
        min={0}
        defaultValue={initialValues?.copies ?? 1}
      />
      <div className="flex gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-full border border-slate bg-transparent px-8 font-semibold text-slate hover:bg-paper"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="h-12 rounded-full bg-slate px-8 font-semibold text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Saving...' : submitLabel}
        </button>
      </div>
      {errorMessage && (
        <p role="alert" className="text-sm text-rose">
          {errorMessage}
        </p>
      )}
    </form>
  )
}
