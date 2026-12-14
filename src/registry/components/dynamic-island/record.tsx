
'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export function Record() {
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setDuration((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="w-full h-full px-4 flex items-center justify-between text-white font-sans">
      {/* Left: Animated Red Waveform */}
      <div className="flex items-center gap-[3px] h-4">
        {[...Array(12)].map((_, i) => (
          <WaveBar key={i} index={i} color="bg-red-500" />
        ))}
      </div>

      {/* Right: Red Timer */}
      <div className="flex items-center gap-2">
         <span className="text-red-500 tabular-nums text-sm tracking-widest font-medium">
          {formatDuration(duration)}
        </span>
      </div>
    </div>
  )
}

function WaveBar({ index, color }: { index: number, color: string }) {
  return (
    <motion.div
      className={`w-[3px] rounded-full ${color}`}
      animate={{
        height: ['20%', '100%', '20%'],
      }}
      transition={{
        duration: 0.8,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
        delay: index * 0.1, // Stagger effect
        repeatDelay: Math.random() * 0.2
      }}
    />
  )
}
