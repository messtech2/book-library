import {describe, it, expect, beforeEach} from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useFontSize } from './useFontSize'




beforeEach(() => {
  localStorage.clear()
  document.documentElement.style.fontSize = ''
})



describe (' useFontSize', () => {
  it('starts at medium when nothing is saved', () => {
    const { result } = renderHook(() => useFontSize())
    expect(result.current.size).toBe('medium')
  })
  it('starts with the saved size', () => {
    localStorage.setItem('fontSize', 'large')
    const { result } = renderHook(() => useFontSize())
    expect(result.current.size).toBe('large')
  })
  it('setSize changes the size', () => {
    const { result } = renderHook(() => useFontSize())
    act(() => {
      result.current.setSize('small')
    })
    expect(result.current.size).toBe('small')
  })
  it('sets the font size on the html element', () => {
    const { result } = renderHook(() => useFontSize())
    act(() => {
      result.current.setSize('large')
    })
    expect(document.documentElement.style.fontSize).toBe('18px')
  })
  it('saves the choice in localStorage', () => {
    const { result } = renderHook(() => useFontSize())
    act(() => {
      result.current.setSize('large')
    })
    expect(localStorage.getItem('fontSize')).toBe('large')
  })


});