'use client'

import React, { useId, useState } from 'react'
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

type IslandState =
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
  soundEnabled?: boolean
}

export default function DynamicIsland({
  className,
  defaultState = 'idle',
  soundEnabled = true,
}: DynamicIslandProps) {
  const deckId = useId()
  const [state, setState] = useState<IslandState>(defaultState)
  const [navStep, setNavStep] = useState<0 | 1 | 2>(0)

  const selectState = (next: IslandState) => {
    if (soundEnabled) playSound('tick')
    setState(next)
  }

  React.useEffect(() => {
    if (state === 'navigation') {
      const interval = setInterval(() => {
        setNavStep((prev) => ((prev + 1) % 3) as 0 | 1 | 2)
      }, 2000)
      return () => clearInterval(interval)
    } else {
      setNavStep(0)
    }
  }, [state])

  return (
    <div
      className={cn(
        'relative flex w-full flex-col items-center justify-center gap-6 overflow-hidden bg-transparent px-4 py-5 font-sans md:flex-row md:gap-8',
        className,
      )}
    >
      {/* --- LEFT: DYNAMIC ISLAND DISPLAY --- */}
      <div className="flex w-full max-w-[390px] flex-1 flex-col items-center justify-center">
        <div className="relative flex min-h-[190px] w-full items-center justify-center">
          <motion.div
            layout
            transition={{
              type: 'spring',
              stiffness: 310,
              damping: 27,
              mass: 0.92,
            }}
            className={cn(
              'relative z-50 flex items-center justify-center overflow-hidden rounded-[32px] bg-black text-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)] dark:shadow-none',
              state === 'idle' ? 'h-[36px] w-[120px] rounded-[24px]' : '',
              state === 'airdrop' ? 'h-[160px] w-[320px] rounded-[32px]' : '',
              state === 'airdrop-mini' ? 'h-[40px] w-[220px] rounded-[24px]' : '',
              state === 'find-my' ? 'h-[40px] w-[240px] rounded-[24px]' : '',
              state === 'timer' ? 'h-[48px] w-[240px] rounded-[24px]' : '',
              state === 'ring' || state === 'silent' ? 'h-[40px] w-[200px] rounded-[24px]' : '',
              state === 'call' ? 'h-[40px] w-[200px] rounded-[24px]' : '',
              state === 'calling' ? 'h-[84px] w-[370px] rounded-[42px]' : '',
              state === 'record' ? 'h-[40px] w-[200px] rounded-[24px]' : '',
              state === 'music' ? 'h-[180px] w-[340px] rounded-[44px]' : '',
              state === 'navigation' && navStep === 0 ? 'h-[40px] w-[200px] rounded-[24px]' : '',
              state === 'navigation' && navStep !== 0 ? 'h-[160px] w-[340px] rounded-[44px]' : '',
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={state === 'ring' || state === 'silent' ? `ring-${state}` : state}
                initial={{ opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.94, filter: 'blur(5px)' }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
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

      {/* --- RIGHT: EXACT SLIM ACTIVITY PILL DOCK (Unchanged UI, Positioned on Right) --- */}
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
