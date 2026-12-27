import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import BookForm from './BookForm'

const renderForm = (props: Partial<ComponentProps<typeof BookForm>> = {}) => {
  const onSubmit = vi.fn()
  render(
    <BookForm
      onSubmit={onSubmit}
      isPending={false}
      submitLabel="Save"
      {...props}
    />,
  )
  return { onSubmit }
}

describe('BookForm', () => {
  it('has a Copies field that starts at 1 for a new book', () => {
    renderForm()

    expect(screen.getByLabelText('Copies')).toHaveValue(1)
  })

  it('shows the copies of the book when editing', () => {
    renderForm({
      initialValues: {
        title: 'Dune',
        author: 'Frank Herbert',
        publishedYear: 1965,
        copies: 4,
      },
    })

    expect(screen.getByLabelText('Copies')).toHaveValue(4)
  })

  it('sends copies as a number when the form is submitted', async () => {
    const { onSubmit } = renderForm()
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Title'), 'Dune')
    await user.type(screen.getByLabelText('Author'), 'Frank Herbert')
    await user.type(screen.getByLabelText(/published year/i), '1965')
    await user.clear(screen.getByLabelText('Copies'))
    await user.type(screen.getByLabelText('Copies'), '5')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ copies: 5 }),
    )
  })

  it('has no Available checkbox', () => {
    renderForm()

    expect(screen.queryByLabelText('Available')).not.toBeInTheDocument()
  })
  it('has no Cancel button when onCancel is not given', () => {
    renderForm()

    expect(
      screen.queryByRole('button', { name: 'Cancel' }),
    ).not.toBeInTheDocument()
  })
  it('calls onCancel when Cancel is clicked', async () => {
    const onCancel = vi.fn()
    renderForm({ onCancel })
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onCancel).toHaveBeenCalled()
  })
})
