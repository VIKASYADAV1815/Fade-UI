'use client'

import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Pause, Play } from 'lucide-react'

export function Timer() {
  const [timeLeft, setTimeLeft] = useState(55) // 55 seconds default
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (!isPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isPaused, timeLeft])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return { m: mins, s: secs.toString().padStart(2, '0') }
  }

  const { m, s } = formatTime(timeLeft)

  return (
    <div className="w-full h-full px-4 flex items-center justify-between bg-black text-white font-sans">
      {/* Left: Controls */}
      <div className="flex items-center gap-4">
        {/* Pause/Play Button (Orange Circle) */}
        <button
          onClick={() => setIsPaused(!isPaused)}
          className="w-10 h-10 rounded-full bg-[#FF9F0A] flex items-center justify-center text-black active:opacity-80 transition-opacity"
        >
          {isPaused ? (
            <Play size={18} fill="currentColor" className="ml-0.5" />
          ) : (
            <Pause size={18} fill="currentColor" />
          )}
        </button>
        {/* Close Button (Grey Circle) */}
        <button
          onClick={() => {}}
          className="w-10 h-10 rounded-full bg-neutral-600 flex items-center justify-center text-white active:bg-neutral-500 transition-colors"
        >
          <X size={18} strokeWidth={3} />
        </button>
      </div>

      {/* Right: Timer Display */}
      <div className="flex items-center justify-end mr-1">
        <div className="flex items-center text-[#FF9F0A] text-[32px] font-bold tabular-nums leading-none tracking-tight">
          <NumberFlow value={m} />
          <span className="mx-[2px] -mt-[2px]">:</span>
          <NumberFlow value={parseInt(s)} pad={2} />
        </div>
      </div>
    </div>
  )
}

function NumberFlow({ value, pad = 0 }: { value: number; pad?: number }) {
  const formatted = value.toString().padStart(pad, '0')
  const digits = formatted.split('')

  return (
    <div className="flex overflow-hidden h-[1.1em]">
      {digits.map((digit, i) => (
        <div key={i} className="relative w-[0.6em] h-[1.2em]">
          <AnimatePresence mode="popLayout">
            <motion.span
              key={digit}
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              exit={{ y: '-100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 25, mass: 0.8 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}
