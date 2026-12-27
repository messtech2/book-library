import { useMutation, useQueryClient } from '@tanstack/react-query'

const borrowBook = async (id: string): Promise<void> => {
  const response = await fetch(`/api/books/${id}/borrow`, { method: 'POST' })

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string
    } | null
    if (response.status === 401) {
      throw new Error('Please sign in to borrow a book')
    }
    if (response.status === 403) {
      throw new Error('You are not allowed to borrow books')
    }
    throw new Error(body?.error ?? 'Failed to borrow book')
  }
}

export const useBorrowBook = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: borrowBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] })
    },
  })
}
