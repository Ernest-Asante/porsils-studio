import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'

const BEAD_PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 98}%`,
  top: `${(i * 29 + 11) % 95}%`,
  size: i % 4 === 0 ? 5 : i % 3 === 0 ? 3.5 : 2,
  delay: (i * 0.45) % 6,
  duration: 7 + (i % 5) * 1.8,
  colorIndex: i % 3,
}))

export default function AmbientBackdrop({ isLight = false }) {
  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  const [mousePos, setMousePos] = useState({ x: -500, y: -500 })

  useEffect(() => {
    const handleMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => window.removeEventListener('pointermove', handleMove)
  }, [])

  const getColor = (idx) => {
    if (isLight) {
      return idx === 0
        ? 'rgba(219, 39, 119, 0.28)'
        : idx === 1
          ? 'rgba(244, 114, 182, 0.35)'
          : 'rgba(190, 24, 93, 0.18)'
    }
    return idx === 0
      ? 'rgba(244, 114, 182, 0.55)'
      : idx === 1
        ? 'rgba(255, 255, 255, 0.42)'
        : 'rgba(251, 207, 232, 0.4)'
  }

  return (
    <>
      {/* Top Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 z-[100] h-[2px] bg-gradient-to-r from-[#BE185D] via-[#F472B6] to-[#FBCFE8] dark:to-white shadow-[0_0_12px_rgba(244,114,182,0.75)] pointer-events-none"
      />

      {/* Fixed Ambient Atmospheric Orbs & Bead Bokeh */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-[#EC4899]/[0.09] dark:bg-[#EC4899]/[0.07] blur-[140px]" />
        <div className="absolute top-[38%] -right-40 h-[620px] w-[620px] rounded-full bg-[#F472B6]/[0.08] dark:bg-[#F472B6]/[0.055] blur-[160px]" />
        <div className="absolute bottom-[-120px] left-[8%] h-[480px] w-[480px] rounded-full bg-[#FBCFE8]/[0.24] dark:bg-white/[0.03] blur-[140px]" />

        {/* Subtle interactive pointer aura */}
        <div
          className="hidden md:block fixed h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150 ease-out"
          style={{
            left: mousePos.x,
            top: mousePos.y,
            background: isLight
              ? 'radial-gradient(circle, rgba(236,72,153,0.09) 0%, rgba(251,207,232,0.05) 40%, transparent 70%)'
              : 'radial-gradient(circle, rgba(244,114,182,0.085) 0%, rgba(255,255,255,0.02) 38%, transparent 70%)',
          }}
        />

        {/* Delicate floating pearl & rose dust particles */}
        {BEAD_PARTICLES.map((p) => {
          const color = getColor(p.colorIndex)
          return (
            <motion.span
              key={p.id}
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                backgroundColor: color,
                boxShadow: `0 0 ${p.size * 3}px ${color}`,
              }}
              animate={{
                y: [-14, 16, -14],
                x: [-5, 7, -5],
                opacity: [0.22, 0.72, 0.22],
                scale: [0.85, 1.2, 0.85],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute rounded-full"
            />
          )
        })}

        {/* Fine atelier dot matrix */}
        <div className="absolute inset-0 atelier-grain opacity-45 dark:opacity-35" />
      </div>
    </>
  )
}
