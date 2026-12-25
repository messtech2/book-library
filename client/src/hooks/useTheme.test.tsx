import { renderHook, act } from '@testing-library/react'
import { beforeEach, describe, it,expect } from 'vitest'
import { useTheme } from './useTheme'



beforeEach(() => {
  localStorage.clear()
  document.documentElement.classList.remove('dark')
})

describe (' useTheme', () => {

    
    it('starts light when nothing is saved', () => {
      const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('light')
  })

  it('starts dark when dark was saved', () => {
    localStorage.setItem('theme', 'dark')
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
  })

  it('toggleTheme switches between light and dark', () => {
    const { result } = renderHook(() => useTheme())
    act(() => {
      result.current.toggleTheme()
    })
    expect(result.current.theme).toBe('dark')
  })

  it('adds the dark class to the html element in dark mode', () => {
    const { result } = renderHook(() => useTheme())
    act(() => {
      result.current.toggleTheme()
    })
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('saves the choice in localStorage', () => {
    const { result } = renderHook(() => useTheme())
    act(() => {
      result.current.toggleTheme()
    })
    expect(localStorage.getItem('theme')).toBe('dark')
  })


})