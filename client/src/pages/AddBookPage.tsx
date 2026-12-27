import { useAddBook } from '../hooks/useAddBook'
import { useMe } from '../hooks/useMe'
import { useNavigate } from 'react-router'
import { useEffect } from 'react'
import BookForm from '../components/BookForm'

export default function AddBookPage() {
  const addBookMutation = useAddBook()
  const { user, loading } = useMe()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && user?.role !== 'admin' && user?.role !== 'librarian') {
      navigate('/')
    }
  }, [user, loading, navigate])

  return (
    <div className="max-w-md">
      <h1 className="mb-6 font-heading text-4xl font-medium text-ink lg:text-5xl">
        Add book
      </h1>
      <div className="rounded-3xl border border-line bg-surface p-7">
        <BookForm
          onSubmit={(data) =>
            addBookMutation.mutate(data, { onSuccess: () => navigate('/') })
          }
          onCancel={() => navigate('/')}
          isPending={addBookMutation.isPending}
          errorMessage={addBookMutation.error?.message}
          submitLabel="Add book"
        />
      </div>
    </div>
  )
}
