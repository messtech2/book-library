import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import FormField from './FormField'

const renderFormField = (
  name: string,
  label: string,
  type: string,
  autoComplete?: string,
) => {
  render(
    <FormField
      name={name}
      label={label}
      type={type}
      autoComplete={autoComplete}
    />,
  )
}

describe('FormField', () => {
  it('connects the label to the input', () => {
    renderFormField('email', 'Email', 'email')

    expect(screen.getByLabelText('Email')).toBeInTheDocument()
  })
  it('uses the given type and name', () => {
    renderFormField('email', 'Email', 'email')
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Email')).toHaveAttribute('name', 'email')
  })

  it('is required', () => {
    renderFormField('email', 'Email', 'email')
    expect(screen.getByLabelText('Email')).toBeRequired()
  })
  it('shows the default value', () => {
    render(
      <FormField name="copies" label="Copies" type="number" defaultValue={3} />,
    )
    expect(screen.getByLabelText('Copies')).toHaveValue(3)
  })
  it('is not required when required is false', () => {
    render(
      <FormField name="email" label="Email" type="email" required={false} />,
    )
    expect(screen.getByLabelText('Email')).not.toBeRequired()
  })

  it('passes min to a number field', () => {
    render(<FormField name="copies" label="Copies" type="number" min={0} />)
    expect(screen.getByLabelText('Copies')).toHaveAttribute('min', '0')
  })
})
