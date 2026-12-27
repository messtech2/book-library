import type { Loan } from '../types/loan'
import { useQuery } from '@tanstack/react-query'

const fetchLoans = async (): Promise<Loan[]> => {
  const response = await fetch('/api/loans/mine')
  if (!response.ok) {
    throw new Error('Failed to fetch loans')
  }
  return response.json() as Promise<Loan[]>
}

export const useMyLoans = () => {
  const { data, isLoading, isError, error, refetch } = useQuery<Loan[]>({
    queryKey: ['loans', 'mine'],
    queryFn: fetchLoans,
    retry: false,
  })

  return {
    loans: data ?? [],
    loading: isLoading,
    error: isError ? error : null,
    reload: () => {
      void refetch()
    },
  }
}
