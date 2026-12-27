import { useTheme } from '../hooks/useTheme'
import { useFontSize } from '../hooks/useFontSize'
import Icon from './Icon'

const sizes = ['small', 'medium', 'large'] as const

const buttonClass =
  'grid h-10 w-10 place-items-center rounded-full bg-transparent text-ink hover:bg-surface'

export const DisplayControls = () => {
  const { theme, toggleTheme } = useTheme()
  const { size, setSize } = useFontSize()
  const nextSize = sizes[(sizes.indexOf(size) + 1) % sizes.length]

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => setSize(nextSize)}
        aria-label={`Text size: ${size}`}
        className={buttonClass}
      >
        <Icon>
          <path d="M10 20l5.5-14 5.5 14M12 15h7" />
          <path d="M2 20l3.5-9 3.5 9M3.3 17h4.4" />
        </Icon>
      </button>
      <button
        type="button"
        onClick={() => toggleTheme()}
        aria-label={theme === 'light' ? 'Dark mode' : 'Light mode'}
        className={buttonClass}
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
      </button>
    </div>
  )
}
