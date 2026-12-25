import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { useMe } from '../hooks/useMe'
import { useLogout } from '../hooks/useLogout'
import { useTheme } from '../hooks/useTheme'

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

const itemClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center justify-center gap-3 rounded-full px-3 py-2 lg:justify-start ${
    isActive ? 'bg-coral text-white' : 'text-ink hover:bg-paper'
  }`
  
  type NavItemProps = { to: string; label: string; icon: ReactNode; end?: boolean }
  
  function NavItem({ to, label, icon, end }: NavItemProps) {
    return (
      <NavLink to={to} end={end} className={itemClass}>
      <Icon>{icon}</Icon>
      <span className="sr-only lg:not-sr-only">{label}</span>
    </NavLink>
  )
}

export default function Sidebar() {
  const { theme, toggleTheme } = useTheme()
  const { user, loading } = useMe()
  const logout = useLogout()
  const isStaff = user?.role === 'admin' || user?.role === 'librarian'

  return (
    <nav aria-label="Main" className="flex h-full flex-col gap-1 p-3">
      <NavItem to="/" end label="Library" icon={<path d="M4 4v16M9 4v16M14 6l4 14M3 20h18" />} />
      {user && (
        <NavItem to="/my-loans" label="My borrowed books" icon={<path d="M6 3h12v18l-6-4-6 4z" />} />
      )}
      {isStaff && (
        <NavItem to="/admin/books" label="Manage books" icon={<path d="M4 7h16M4 12h16M4 17h10" />} />
      )}
      {!loading && !user && (
        <>
          <NavItem to="/login" label="Sign in" icon={<path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9" />} />
          <NavItem
            to="/register"
            label="Register"
            icon={
              <>
                <circle cx="10" cy="8" r="3.5" />
                <path d="M3 20c0-4 3-6 7-6M17 14v6M14 17h6" />
              </>
            }
          />
        </>
      )}
      <div>

             <button
                  type="button"
                  onClick={() => toggleTheme()}
                  className="flex items-center justify-center gap-3 rounded-full px-3 py-2 text-ink bg-transparent hover:bg-paper lg:justify-start"
                >
                  <Icon>
                    {theme === 'light' ? (
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                    ) : (
                      <>
                        <circle cx="12" cy="12" r="4" />
                        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                      </>
                    )}
                  </Icon>
                  <span className="sr-only lg:not-sr-only">{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
                </button>

      </div>
      {user && (
        <div className="mt-auto flex flex-col gap-1">
          <div className="flex items-center justify-center gap-3 px-3 py-2 lg:justify-start">
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate text-sm font-medium text-white"
            >
              {user.firstName.charAt(0)}
            </span>
            <div className="hidden lg:block">
              <p className="text-sm font-medium text-ink">{user.firstName}</p>
              <p className="text-xs text-muted">{user.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="flex items-center justify-center gap-3 rounded-full px-3 py-2 text-ink bg-transparent hover:bg-paper lg:justify-start"
          >
            <Icon>
              <path d="M14 5h5v14h-5M10 8l-4 4 4 4M6 12h9" />
            </Icon>
            <span className="sr-only lg:not-sr-only">Sign out</span>
          </button>
        </div>
      )}
    </nav>
  )
}