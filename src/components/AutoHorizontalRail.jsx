import { useRef, useState } from 'react'
import { useInView } from 'framer-motion'

/**
 * Seamless horizontal auto-scrolling rail that glides right -> left
 * once the section enters the viewport, and pauses smoothly on hover,
 * touch, or keyboard focus.
 */
export default function AutoHorizontalRail({
  children,
  speedSeconds = 28,
  className = '',
  fadeFrom = 'from-[#FCF7F9] dark:from-[#0A0A0C]',
}) {
  const ref = useRef(null)
  const isInView = useInView(ref, { amount: 0.12 })
  const [isPaused, setIsPaused] = useState(false)

  const running = isInView && !isPaused

  return (
    <div
      ref={ref}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className={`relative overflow-hidden select-none ${className}`}
    >
      {/* Left & Right Atmospheric Edge Fades */}
      <div
        className={`pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-8 sm:w-16 bg-gradient-to-r ${fadeFrom} to-transparent`}
      />
      <div
        className={`pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-8 sm:w-16 bg-gradient-to-l ${fadeFrom} to-transparent`}
      />

      <div
        style={{
          animationDuration: `${speedSeconds}s`,
          animationPlayState: running ? 'running' : 'paused',
        }}
        className="animate-rail-left flex w-max items-stretch gap-4 sm:gap-5 py-1"
      >
        <div className="flex items-stretch gap-4 sm:gap-5 shrink-0">
          {children}
        </div>
        <div
          aria-hidden="true"
          className="flex items-stretch gap-4 sm:gap-5 shrink-0"
        >
          {children}
        </div>
      </div>
    </div>
  )
}
