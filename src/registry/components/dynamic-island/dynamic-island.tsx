'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import {
  Radio,
  Timer as TimerIcon,
  Bell,
  BellOff,
  Phone,
  PhoneOff,
  Mic,
  Music as MusicIcon,
  Navigation as NavigationIcon,
  ArrowUp,
} from 'lucide-react'

// Import Sub-Components
import { Timer } from './timer'
import { RingSilent } from './ring-silent'
import { AirDrop } from './airdrop'
import { Call } from './call'
import { Record } from './record'
import { Music } from './music'
import { AirDropMini } from './airdrop-mini'
import { FindMy } from './find-my'
import { Navigation } from './navigation'
import { Calling } from './calling'

export type IslandState =
  | 'idle'
  | 'airdrop'
  | 'timer'
  | 'ring'
  | 'silent'
  | 'call'
  | 'calling'
  | 'record'
  | 'music'
  | 'airdrop-mini'
  | 'find-my'
  | 'navigation'

interface DynamicIslandProps {
  className?: string
  defaultState?: IslandState
  /** Optional external state for smooth programmatic morphing without remounting */
  controlledState?: IslandState
  /** Hide the side activity control deck for compact showcase tiles */
  hideControls?: boolean
  soundEnabled?: boolean
  /** "device" pins the island to the top of a phone screen, controls below */
  placement?: 'inline' | 'device'
}

/** Widest state ("calling"); the island is scaled down when there is less room */
const MAX_ISLAND_WIDTH = 356

function getIslandGeometry(
  state: IslandState,
  navStep: 0 | 1 | 2,
): { width: number; height: number; borderRadius: number } {
  switch (state) {
    case 'idle':
      return { width: 120, height: 36, borderRadius: 24 }
    case 'airdrop':
      return { width: 320, height: 160, borderRadius: 34 }
    case 'airdrop-mini':
      return { width: 220, height: 40, borderRadius: 24 }
    case 'find-my':
      return { width: 240, height: 40, borderRadius: 24 }
    case 'timer':
      return { width: 240, height: 48, borderRadius: 26 }
    case 'ring':
    case 'silent':
    case 'call':
    case 'record':
      return { width: 204, height: 40, borderRadius: 24 }
    case 'calling':
      return { width: 356, height: 84, borderRadius: 42 }
    case 'music':
      return { width: 340, height: 180, borderRadius: 44 }
    case 'navigation':
      return navStep === 0
        ? { width: 208, height: 42, borderRadius: 24 }
        : { width: 340, height: 160, borderRadius: 42 }
  }
}

export default function DynamicIsland({
  className,
  defaultState = 'idle',
  controlledState,
  hideControls = false,
  soundEnabled = true,
  placement = 'inline',
}: DynamicIslandProps) {
  const deckId = useId()
  const onDevice = placement === 'device'
  const stageRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(1)

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setFit(Math.min(1, (el.clientWidth - 8) / MAX_ISLAND_WIDTH))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [internalState, setInternalState] = useState<IslandState>(defaultState)
  const [navStep, setNavStep] = useState<0 | 1 | 2>(0)

  const state = controlledState ?? internalState

  const selectState = (next: IslandState) => {
    if (soundEnabled) playSound('tick')
    setInternalState(next)
  }

  React.useEffect(() => {
    if (state === 'navigation') {
      setNavStep(1)
      const interval = setInterval(() => {
        setNavStep((prev) => ((prev + 1) % 3) as 0 | 1 | 2)
      }, 1900)
      return () => clearInterval(interval)
    } else {
      setNavStep(0)
    }
  }, [state])

  const geometry = getIslandGeometry(state, navStep)

  return (
    <div
      className={cn(
        'relative flex w-full flex-col items-center gap-6 overflow-hidden bg-transparent font-sans',
        onDevice
          ? 'h-full justify-between px-3 pb-4'
          : cn('justify-center', hideControls ? 'px-2 py-2' : 'px-4 py-5 md:flex-row md:gap-8'),
        className,
      )}
    >
      {/* --- LEFT: DYNAMIC ISLAND DISPLAY (True Numeric Spring Morph — 120fps even under CSS scale!) --- */}
      <div
        ref={stageRef}
        className={cn(
          'flex w-full max-w-[380px] flex-col items-center',
          onDevice ? 'justify-start pt-[6px]' : 'flex-1 justify-center',
        )}
      >
        <div
          className={cn(
            'relative flex min-h-[192px] w-full justify-center',
            onDevice ? 'items-start' : 'items-center',
          )}
        >
          <div
            className="flex shrink-0 justify-center"
            style={{
              width: MAX_ISLAND_WIDTH,
              transform: fit < 1 ? `scale(${fit})` : undefined,
              transformOrigin: onDevice ? 'top center' : 'center',
            }}
          >
          <motion.div
            initial={false}
            animate={{
              width: geometry.width,
              height: geometry.height,
              borderRadius: geometry.borderRadius,
            }}
            transition={{
              type: 'spring',
              stiffness: 330,
              damping: 28,
              mass: 0.85,
            }}
            className="relative z-50 flex items-center justify-center overflow-hidden bg-black text-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)] will-change-[width,height,border-radius] dark:shadow-none"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={state === 'ring' || state === 'silent' ? `ring-${state}` : state}
                initial={{ opacity: 0, scale: 0.88, filter: 'blur(7px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.9, filter: 'blur(6px)' }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full"
              >
                {state === 'idle' && <div className="h-full w-full" />}
                {state === 'airdrop' && <AirDrop />}
                {state === 'airdrop-mini' && <AirDropMini />}
                {state === 'find-my' && <FindMy />}
                {state === 'timer' && <Timer />}
                {(state === 'ring' || state === 'silent') && (
                  <RingSilent mode={state as 'ring' | 'silent'} />
                )}
                {state === 'call' && <Call />}
                {state === 'calling' && <Calling />}
                {state === 'record' && <Record />}
                {state === 'music' && <Music />}
                {state === 'navigation' && <Navigation step={navStep} />}
              </motion.div>
            </AnimatePresence>
          </motion.div>
          </div>
        </div>
      </div>

      {/* --- RIGHT: EXACT SLIM ACTIVITY PILL DOCK --- */}
      {!hideControls && (
      <div className="relative z-40 grid w-full max-w-[216px] shrink-0 grid-cols-2 gap-1 rounded-[14px] border border-black/[0.075] bg-black/[0.03] p-1.5 backdrop-blur-xl dark:border-transparent dark:bg-[#141416]">
        {(
          [
            { id: 'idle', label: 'Idle', icon: <span className="h-[3px] w-2.5 rounded-full bg-current" /> },
            { id: 'airdrop', label: 'AirDrop', icon: <Radio className="size-3" strokeWidth={1.9} /> },
            { id: 'timer', label: 'Timer', icon: <TimerIcon className="size-3" strokeWidth={1.9} /> },
            { id: 'ring', label: 'Ring', icon: <Bell className="size-3" strokeWidth={1.9} /> },
            { id: 'silent', label: 'Silent', icon: <BellOff className="size-3" strokeWidth={1.9} /> },
            { id: 'call', label: 'Call', icon: <Phone className="size-3" strokeWidth={1.9} /> },
            { id: 'calling', label: 'Calling', icon: <PhoneOff className="size-3" strokeWidth={1.9} /> },
            { id: 'record', label: 'Record', icon: <Mic className="size-3" strokeWidth={1.9} /> },
            { id: 'music', label: 'Music', icon: <MusicIcon className="size-3" strokeWidth={1.9} /> },
            { id: 'airdrop-mini', label: 'Drop', icon: <ArrowUp className="size-3" strokeWidth={1.9} /> },
            { id: 'find-my', label: 'Find My', icon: <span className="size-2.5 rounded-full border-[1.7px] border-current" /> },
            { id: 'navigation', label: 'Maps', icon: <NavigationIcon className="size-3" strokeWidth={1.9} /> },
          ] as const
        ).map((btn) => (
          <ControlButton
            key={btn.id}
            deckId={deckId}
            label={btn.label}
            active={state === btn.id}
            onClick={() => selectState(btn.id)}
            icon={btn.icon}
          />
        ))}
      </div>
      )}
    </div>
  )
}

function ControlButton({
  deckId,
  label,
  active,
  onClick,
  icon,
}: {
  deckId: string
  label: string
  active: boolean
  onClick: () => void
  icon: React.ReactNode
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 460, damping: 28 }}
      className={cn(
        'relative inline-flex h-7 w-full cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 text-[11px] font-medium transition-colors',
        active
          ? 'text-foreground'
          : 'text-muted-foreground hover:text-foreground'
      )}
    >
      {active && (
        <motion.span
          layoutId={`${deckId}-active`}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          className="pointer-events-none absolute inset-0 rounded-[9px] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.1)] dark:bg-[#23232c]"
        />
      )}
      <span className="relative z-10 flex items-center justify-center">
        {icon}
      </span>
      <span className="relative z-10 leading-none">{label}</span>
    </motion.button>
  )
}
