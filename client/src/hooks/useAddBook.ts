import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Book, NewBook } from '../types/book';



const addBook = async (data: NewBook): Promise<Book> => {
const response = await fetch('/api/books', {
      method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    
    body: JSON.stringify(data ),
  });

if (response.status === 401) {
  throw new Error('Please sign in to add a book');
}
if (response.status === 403) {
  throw new Error('You are not allowed to add books');
}
if (response.status === 400) {
  throw new Error('Invalid book data');
}

  if (!response.ok) {
    throw new Error('Failed to Add book');
  }

  return response.json() as Promise<Book>;
};

export const useAddBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
};




