'use client'

import type { CSSProperties, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'

type EditableRevealProps = {
  children: ReactNode
  index?: number
  as?: keyof HTMLElementTagNameMap
  className?: string
  delay?: number
  style?: CSSProperties
  id?: string
}

const STAGGER_MS = 90
const BASE_DELAY_MS = 40

// IntersectionObserver-driven fade + slide-up. The hidden state is only applied
// after mount so SSR / no-JS visitors always see the content. Index adds a
// staggered delay so sibling reveals cascade in the reference's rhythm.
export function EditableReveal({
  children,
  index = 0,
  as = 'div',
  className = '',
  delay,
  style,
  id,
}: EditableRevealProps) {
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    setMounted(true)
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const revealDelay = typeof delay === 'number' ? delay : BASE_DELAY_MS + index * STAGGER_MS

  const Tag = as as unknown as 'div'
  const composed: CSSProperties = {
    ...(style || {}),
    ['--reveal-delay' as string]: `${revealDelay}ms`,
  }

  return (
    <Tag
      id={id}
      ref={ref as never}
      data-mounted={mounted ? 'true' : 'false'}
      data-visible={visible ? 'true' : 'false'}
      className={`editable-reveal ${className}`}
      style={composed}
    >
      {children}
    </Tag>
  )
}
