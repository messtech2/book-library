import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import LoginPage from './LoginPage'
import { useLogin } from '../hooks/useLogin'
import { useMe } from '../hooks/useMe'
import { MemoryRouter } from 'react-router'
import { userEvent } from '@testing-library/user-event'

vi.mock('../hooks/useLogin')
vi.mock('../hooks/useMe')

const mutate = vi.fn()

beforeEach(() => {
  mutate.mockClear()
})

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllEnvs()
})

const renderLoginPage = () => {
  vi.mocked(useMe).mockReturnValue({
    user: null,
    loading: false,
  } as unknown as ReturnType<typeof useMe>)
  vi.mocked(useLogin).mockReturnValue({
    mutate,
    isPending: false,
    isError: false,
    error: null,
  } as unknown as ReturnType<typeof useLogin>)

  render(
    <MemoryRouter initialEntries={['/login']}>
      <LoginPage />
    </MemoryRouter>,
  )
}

describe('LoginPage demo buttons', () => {
  it('shows no demo buttons when the demo switch is off', () => {
    vi.stubEnv('VITE_DEMO_MODE', 'false')
    renderLoginPage()
    expect(
      screen.queryByRole('button', { name: 'Try as member' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Try as librarian' }),
    ).not.toBeInTheDocument()
  })
  it('shows Try as member and Try as librarian when the demo switch is on', () => {
    vi.stubEnv('VITE_DEMO_MODE', 'true')
    renderLoginPage()
    expect(
      screen.getByRole('button', { name: 'Try as member' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Try as librarian' }),
    ).toBeInTheDocument()
  })
  it('signs in with the member demo account when Try as member is clicked', async () => {
    vi.stubEnv('VITE_DEMO_MODE', 'true')
    renderLoginPage()
    const memberButton = screen.getByRole('button', { name: 'Try as member' })
    await userEvent.click(memberButton)
    expect(mutate).toHaveBeenCalledWith({
      email: 'member@demo.local',
      password: 'DemoPass123',
    })
  })
  it('signs in with the librarian demo account when Try as librarian is clicked', async () => {
    vi.stubEnv('VITE_DEMO_MODE', 'true')
    renderLoginPage()
    const librarianButton = screen.getByRole('button', {
      name: 'Try as librarian',
    })
    await userEvent.click(librarianButton)
    expect(mutate).toHaveBeenCalledWith({
      email: 'librarian@demo.local',
      password: 'DemoPass123',
    })
  })
})
