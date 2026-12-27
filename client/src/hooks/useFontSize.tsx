import { useEffect, useState } from 'react'

const useFontSize = () => {
  const [size, setSize] = useState<'small' | 'medium' | 'large'>(() => {
    const savedSize = localStorage.getItem('fontSize')
    return savedSize === 'large'
      ? 'large'
      : savedSize === 'small'
        ? 'small'
        : 'medium'
  })

  useEffect(() => {
    const fontSize = size
    if (fontSize === 'large') {
      document.documentElement.style.fontSize = '18px'
    } else if (fontSize === 'small') {
      document.documentElement.style.fontSize = '14px'
    } else {
      document.documentElement.style.fontSize = '16px'
    }
    localStorage.setItem('fontSize', size)
  }, [size])

  return { size, setSize }
}

export { useFontSize }
