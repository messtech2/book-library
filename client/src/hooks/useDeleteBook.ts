import { useMutation, useQueryClient } from '@tanstack/react-query'

const deleteBook = async (id: string): Promise<void> => {
  const response = await fetch(`/api/books/${id}`, { method: 'DELETE' })

  if (response.status === 401) {
    throw new Error('Please sign in to delete a book')
  }
  if (response.status === 403) {
    throw new Error('You are not allowed to delete books')
  }
  if (response.status === 404) {
    throw new Error('The book is already gone')
  }

  if (!response.ok) {
    throw new Error('Failed to Delete book')
  }
}

export const useDeleteBook = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] })
    },
  })
}
