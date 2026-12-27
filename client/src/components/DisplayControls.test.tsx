import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DisplayControls } from './DisplayControls'
import { userEvent } from '@testing-library/user-event'

beforeEach(() => {
  localStorage.clear()
  document.documentElement.classList.remove('dark')
  document.documentElement.style.fontSize = ''
})

describe('DisplayControls', () => {
  it('shows a Dark mode button while the theme is light', () => {
    render(<DisplayControls />)
    expect(
      screen.getByRole('button', { name: 'Dark mode' }),
    ).toBeInTheDocument()
  })
  it('shows a Light mode button after clicking it', async () => {
    render(<DisplayControls />)
    const darkModeButton = screen.getByRole('button', { name: 'Dark mode' })
    await userEvent.click(darkModeButton)
    expect(
      screen.getByRole('button', { name: 'Light mode' }),
    ).toBeInTheDocument()
  })
  it('adds the dark class to the html element after clicking', async () => {
    render(<DisplayControls />)
    const darkModeButton = screen.getByRole('button', { name: 'Dark mode' })
    await userEvent.click(darkModeButton)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
  it('shows a Text size button with the current size', () => {
    render(<DisplayControls />)
    expect(
      screen.getByRole('button', { name: 'Text size: medium' }),
    ).toBeInTheDocument()
  })
  it('moves to the next size when clicked', async () => {
    render(<DisplayControls />)
    const textSizeButton = screen.getByRole('button', {
      name: 'Text size: medium',
    })
    await userEvent.click(textSizeButton)
    expect(
      screen.getByRole('button', { name: 'Text size: large' }),
    ).toBeInTheDocument()
  })
  it('goes from large back to small', async () => {
    localStorage.setItem('fontSize', 'large')
    render(<DisplayControls />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Text size: large' }),
    )
    expect(
      screen.getByRole('button', { name: 'Text size: small' }),
    ).toBeInTheDocument()
  })
})
