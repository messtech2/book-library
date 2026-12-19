import { useMutation, useQueryClient } from '@tanstack/react-query';


const returnBook = async (id: string): Promise<void> => {
  const response = await fetch(`/api/loans/${id}/return`, { method: 'POST' });

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    if (response.status === 401) {
      throw new Error('Please sign in to return a book');
    }
    if (response.status === 403) {
      throw new Error('You are not allowed to return books');
    }
    if (response.status === 404) {
      throw new Error('Loan not found');
    }
    throw new Error(body?.error ?? 'Failed to return book');
  }
};

export const useReturnBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: returnBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loans','mine'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
};
