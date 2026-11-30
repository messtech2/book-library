import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Book, NewBook } from '../types/book';




const editBook = async ({ id, data }: { id: string; data: NewBook }): Promise<Book> => {

const response = await fetch(`/api/books/${id}`, {
      method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    
    body: JSON.stringify(data ),
  });

if (response.status === 401) {
  throw new Error('Please sign in to edit a book');
}
if (response.status === 403) {
  throw new Error('You are not allowed to edit books');
}
if (response.status === 400) {
  throw new Error('Invalid book data');
}

  if (!response.ok) {
    throw new Error('Failed to Edit book');
  }

  return response.json() as Promise<Book>;
};


export const useUpdateBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
};




