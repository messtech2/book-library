export type Loan = {
  id: string
  user: string
  book: { id: string; title: string; author: string }
  borrowedAt: string
  dueAt: string
  returnedAt?: string
}
