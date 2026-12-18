import { useEffect, useRef } from 'react'

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || reducedMotion) return

    let ringX = 0
    let ringY = 0
    let targetX = 0
    let targetY = 0
    let frame = 0

    const moveCursor = (event: PointerEvent) => {
      targetX = event.clientX
      targetY = event.clientY

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`
      }

      document.documentElement.classList.add('custom-cursor-active')
    }

    const animateRing = () => {
      ringX += (targetX - ringX) * 0.16
      ringY += (targetY - ringY) * 0.16

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`
      }

      frame = window.requestAnimationFrame(animateRing)
    }

    const updatePointerSize = (event: PointerEvent) => {
      const target = event.target as Element
      const interactive = target.closest('a, button, input, select, textarea, [role="button"]')
      ringRef.current?.classList.toggle('cursor-active', Boolean(interactive))
      dotRef.current?.classList.toggle('cursor-active', Boolean(interactive))
    }

    const hideCursor = () => {
      document.documentElement.classList.remove('custom-cursor-active')
    }

    document.addEventListener('pointermove', moveCursor)
    document.addEventListener('pointermove', updatePointerSize)
    document.documentElement.addEventListener('pointerleave', hideCursor)
    frame = window.requestAnimationFrame(animateRing)

    return () => {
      document.removeEventListener('pointermove', moveCursor)
      document.removeEventListener('pointermove', updatePointerSize)
      document.documentElement.removeEventListener('pointerleave', hideCursor)
      window.cancelAnimationFrame(frame)
      document.documentElement.classList.remove('custom-cursor-active')
    }
  }, [])

  return (
    <>
      <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="custom-cursor-ring" aria-hidden="true" />
    </>
  )
}
