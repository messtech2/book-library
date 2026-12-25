import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { useMe } from '../hooks/useMe'
import { useLogout } from '../hooks/useLogout'
import Sidebar from './Sidebar'

import { userEvent } from '@testing-library/user-event';



vi.mock('../hooks/useMe')
vi.mock('../hooks/useLogout')

const mutate = vi.fn()

beforeEach(() => {
mutate.mockClear()
localStorage.clear()
document.documentElement.classList.remove('dark')
})


const renderSidebar = (user: { firstName: string, role: 'member' | 'librarian' | 'admin' } | null, loading  = false) => {

  vi.mocked(useMe).mockReturnValue({ user, loading } as unknown as ReturnType<typeof useMe>)
  vi.mocked(useLogout).mockReturnValue({
    mutate,
    isPending: false,
    isError: false,
    error: null,
  } as unknown as ReturnType<typeof useLogout>)

  render(
    <MemoryRouter initialEntries={['/']}>
      <Sidebar />
    </MemoryRouter>
  )
}

describe('Sidebar', () => {
it('shows the Library link to everyone', () => {
  renderSidebar(null)
  expect(screen.getByRole('link', { name: 'Library' })).toBeInTheDocument()
})
  it('shows Sign in and Register and no My borrowed books when signed out', () => {
    renderSidebar(null)
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'My borrowed books' })).not.toBeInTheDocument()
  })  
  it('shows no Sign in link while the user is still loading', () => {
    renderSidebar(null, true)
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })

  it('shows My borrowed books and hides Sign in and Register for a member', () => {
    renderSidebar({ firstName: 'John', role: 'member' })
    expect(screen.getByRole('link', { name: 'My borrowed books' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Register' })).not.toBeInTheDocument()
  })
  it('shows Manage books for a librarian', () => {
    renderSidebar({ firstName: 'John', role: 'librarian' })
    expect(screen.getByRole('link', { name: 'Manage books' })).toBeInTheDocument()
  })
  it('shows Manage books for an admin', () => {
    renderSidebar({ firstName: 'John', role: 'admin' })
    expect(screen.getByRole('link', { name: 'Manage books' })).toBeInTheDocument()
  })
  it('shows the user first name and role', () => {
    renderSidebar({ firstName: 'John', role: 'member' })
    expect(screen.getByText('John')).toBeInTheDocument()
    expect(screen.getByText('member')).toBeInTheDocument()
  })
  it('calls logout when Sign out is clicked', async() => {
    renderSidebar({ firstName: 'John', role: 'member' })
    const signOutButton = screen.getByRole('button', { name: 'Sign out' })
    await userEvent.click(signOutButton)
    expect(mutate).toHaveBeenCalled()
  })
  it('shows My borrowed books and hides Manage books for a member', () => {
    renderSidebar({ firstName: 'John', role: 'member' })
    expect(screen.getByRole('link', { name: 'My borrowed books' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Manage books' })).not.toBeInTheDocument()
  })
    it('shows a Dark mode button while the theme is light', () => {
      renderSidebar(null)
      expect(screen.getByRole('button', { name: 'Dark mode' })).toBeInTheDocument()
    })
    it('shows a Light mode button after clicking it', async() => {
    renderSidebar(null)

      const darkModeButton = screen.getByRole('button', { name: 'Dark mode' })
      await userEvent.click(darkModeButton)
      expect(screen.getByRole('button', { name: 'Light mode' })).toBeInTheDocument()
    })
    it('adds the dark class to the html element after clicking', async() => {
      renderSidebar(null)
      const darkModeButton = screen.getByRole('button', { name: 'Dark mode' })
     await userEvent.click(darkModeButton)
      expect(document.documentElement.classList.contains('dark')).toBe(true)
    })

}
)

