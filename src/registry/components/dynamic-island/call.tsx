
'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Phone } from 'lucide-react'

export function Call() {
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
      {/* Left: Icon + Duration */}
      <div className="flex items-center gap-3">
        <div className="w-5 h-5 flex items-center justify-center text-green-500">
          <Phone size={16} fill="currentColor" />
        </div>
        <span className="text-green-500 tabular-nums text-sm tracking-widest font-medium">
          {formatDuration(duration)}
        </span>
      </div>

      {/* Right: Animated Waveform */}
      <div className="flex items-center gap-[3px] h-4">
        {[...Array(12)].map((_, i) => (
          <WaveBar key={i} index={i} />
        ))}
      </div>
    </div>
  )
}

function WaveBar({ index }: { index: number }) {
  return (
    <motion.div
      className="w-[3px] bg-green-500 rounded-full"
      animate={{
        height: ['20%', '100%', '20%'],
      }}
      transition={{
        duration: 0.8,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
        delay: index * 0.05, // Stagger effect
      }}
    />
  )
}
