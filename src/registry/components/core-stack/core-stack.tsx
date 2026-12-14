'use client'

import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { playSound } from '@/lib/sound'
import {
  SiNextdotjs,
  SiTypescript,
  SiFramer,
  SiReact,
  SiTailwindcss,
} from 'react-icons/si'

type TechKey = 'next' | 'typescript' | 'framer' | 'react' | 'tailwind'

interface Tech {
  key: TechKey
  name: string
  version: string
}

const TECHS: Tech[] = [
  { key: 'next', name: 'Next.js', version: 'v15' },
  { key: 'typescript', name: 'TypeScript', version: 'v5.8' },
  { key: 'framer', name: 'Motion', version: 'v12' },
  { key: 'react', name: 'React', version: 'v19' },
  { key: 'tailwind', name: 'Tailwind CSS', version: 'v4' },
]

const LOGOS: Record<TechKey, ReactNode> = {
  next: <SiNextdotjs className="w-full h-full" />,
  typescript: <SiTypescript className="w-full h-full" />,
  framer: <SiFramer className="w-full h-full" />,
  react: <SiReact className="w-full h-full" />,
  tailwind: <SiTailwindcss className="w-full h-full" />,
}

export function CoreStack({
  className,
  accent,
  soundEnabled = true,
}: {
  className?: string
  accent?: string
  soundEnabled?: boolean
}) {
  return (
    <div className={`w-full flex flex-col items-center justify-center py-14 sm:py-20 select-none ${className ?? ''}`}>
      <div className="mb-14 sm:mb-16 flex flex-col items-center text-center">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="h-[1px] w-6 bg-gradient-to-r from-transparent to-foreground/20" />
          <span className="text-[11px] font-medium tracking-[-0.01em] text-muted-foreground">
            Core stack
          </span>
          <div className="h-[1px] w-6 bg-gradient-to-l from-transparent to-foreground/20" />
        </div>
        <h2 className="text-foreground text-[24px] sm:text-[26px] font-medium tracking-[-0.032em] leading-[1.15]">
          Engineered <span className="text-muted-foreground">solutions.</span>
        </h2>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 lg:gap-6" style={{ perspective: '1200px' }}>
        {TECHS.map((t) => (
          <TechItem key={t.key} tech={t} accent={accent} soundEnabled={soundEnabled} />
        ))}
      </div>
    </div>
  )
}

function TechItem({
  tech,
  accent,
  soundEnabled,
}: {
  tech: Tech
  accent?: string
  soundEnabled: boolean
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  const lift = (up: boolean) => {
    setIsHovered(up)
    if (!up) return
    setHasInteracted(true)
    if (soundEnabled) playSound('tick')
  }

  return (
    <div
      className="relative flex flex-col items-center"
      // mouse: hover. touch and pen: tap to lift, tap again (or elsewhere) to land
      tabIndex={0}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') lift(true)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setIsHovered(false)
      }}
      onPointerUp={(e) => {
        if (e.pointerType !== 'mouse') lift(!isHovered)
      }}
      onBlur={() => setIsHovered(false)}
    >
      {/* Minimal Rectangular White Tooltip */}
      <div className="absolute bottom-[calc(100%+4px)] flex flex-col items-center pointer-events-none z-30">
        <motion.div
          className="flex flex-col items-center"
          style={{ willChange: 'transform, opacity' }}
          initial={false}
          animate={
            isHovered
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 6, scale: 0.96 }
          }
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        >
          <div className="relative min-w-[118px] px-3.5 py-1.5 rounded-[7px] bg-white/95 dark:bg-[#1a1a1f]/95 border border-black/[0.08] dark:border-white/[0.11] shadow-[0_6px_16px_-6px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.6)] whitespace-nowrap flex items-center justify-between gap-3">
            <span className="text-[11px] font-medium tracking-[-0.015em] text-foreground leading-none">
              {tech.name}
            </span>
            <span
              style={accent && accent !== '#2563eb' ? { color: accent } : undefined}
              className="text-[10px] font-normal text-muted-foreground/80 leading-none tabular-nums"
            >
              {tech.version}
            </span>
          </div>
          <motion.div
            className="w-[1px] bg-gradient-to-b from-foreground/30 via-foreground/12 to-transparent"
            style={{
              originY: 0,
              ...(accent && accent !== '#2563eb'
                ? { background: `linear-gradient(to bottom, ${accent}, transparent)` }
                : {}),
            }}
            initial={false}
            animate={{ height: isHovered ? 22 : 0 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          />
        </motion.div>
      </div>

      {/* 3D Tilting Base (Never overshoots behind inner tile) */}
      <motion.div
        initial={false}
        animate={
          isHovered
            ? { rotateX: 55, y: 10 }
            : { rotateX: 0, y: 0 }
        }
        transition={
          isHovered
            ? { type: 'spring', stiffness: 150, damping: 22, mass: 0.9 }
            : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
        }
        style={{
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
        className="group relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center cursor-pointer"
      >
        {/* Outer Frame sits strictly behind inner tile at translateZ(-4px) so zero clipping/blink */}
        <div
          style={{ transform: 'translateZ(-4px)' }}
          className={`absolute inset-0 rounded-[10px] border p-[2px] transition-[border-color,background-color,box-shadow] duration-300 ${
            isHovered
              ? 'border-transparent bg-transparent shadow-none'
              : 'border-black/[0.09] dark:border-white/[0.16] bg-[#f8f8f8] dark:bg-[#1a1a1a] shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.55)]'
          }`}
        />

        <div
          style={{ transform: 'translateZ(-2px)' }}
          className={`absolute inset-[5px] rounded-lg border border-dotted transition-colors duration-300 ${
            isHovered ? 'border-foreground/[0.12]' : 'border-transparent'
          }`}
        />

        {/* Inner Tile: Smooth 3D Hover Lift -> Clean Land, Single Hop Up, Smooth Settle */}
        <motion.div
          className={`absolute inset-[3px] rounded-[7px] border overflow-hidden flex items-center justify-center z-10 transition-[border-color,background-color,box-shadow] duration-300 ${
            isHovered
              ? 'border-foreground/[0.14] bg-background shadow-[0_14px_26px_-10px_rgba(15,23,42,0.18)] dark:shadow-[0_16px_30px_-10px_rgba(0,0,0,0.72)]'
              : 'border-black/[0.06] dark:border-white/[0.1] bg-white dark:bg-[#0e0e0e]'
          }`}
          style={{ willChange: 'transform' }}
          initial={false}
          animate={
            isHovered
              ? { z: 45, y: -6, scale: 1.02 }
              : hasInteracted
                ? {
                    z: 0,
                    y: [0, 1.5, -5.5, 0.5, 0],
                    scale: [1, 0.97, 1.03, 0.995, 1],
                  }
                : { z: 0, y: 0, scale: 1 }
          }
          transition={
            isHovered
              ? { type: 'spring', stiffness: 200, damping: 22, mass: 0.9 }
              : {
                  z: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 0.62, times: [0, 0.34, 0.62, 0.84, 1], ease: 'easeOut' },
                  scale: { duration: 0.62, times: [0, 0.34, 0.62, 0.84, 1], ease: 'easeOut' },
                }
          }
        >
          <div
            className={`w-6 h-6 sm:w-7 sm:h-7 transition-colors duration-300 ${
              isHovered ? 'text-foreground' : 'text-foreground/65'
            }`}
          >
            {LOGOS[tech.key]}
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default CoreStack
