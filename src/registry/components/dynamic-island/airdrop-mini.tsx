'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import confetti from 'canvas-confetti'

export function AirDropMini() {
  const [status, setStatus] = useState<'sending' | 'sent'>('sending')

  useEffect(() => {
    const timer = setTimeout(() => {
      setStatus('sent')
      // Trigger confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.2 }, // Top area
        colors: ['#34C759', '#32ADE6', '#ffffff'],
        zIndex: 9999
      })
    }, 2000) // Duration to match circle animation
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="w-full h-full px-2 flex items-center justify-between text-white font-sans">
      {/* Left: Icon + Text */}
      <div className="flex items-center gap-3">
        {/* AirDrop Icon / Avatar */}
        <div className="relative w-8 h-8 shrink-0">
          <img
            src="https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg"
            alt="User"
            className="w-full h-full rounded-full object-cover border border-white/10"
          />
        </div>

        <div className="flex flex-col justify-center">
          <span className="text-neutral-400 text-[10px] font-medium leading-none">AirDrop</span>
          <span className={cn(
            "text-[13px] font-semibold leading-tight mt-0.5",
            status === 'sent' ? "text-[#34C759]" : "text-white"
          )}>
            {status === 'sending' ? 'Sending...' : 'Sent'}
          </span>
        </div>
      </div>

      {/* Right: Animated Circle + Arrow */}
      <div className="relative w-8 h-8 flex items-center justify-center mr-1">
        {status === 'sending' ? (
          <svg className="w-full h-full -rotate-90" viewBox="0 0 32 32">
            {/* Background Circle */}
            <circle
              cx="16"
              cy="16"
              r="13"
              stroke="#333"
              strokeWidth="3.5"
              fill="transparent"
              className="opacity-50"
            />
            {/* Progress Circle */}
            <motion.circle
              cx="16"
              cy="16"
              r="13"
              stroke="#007AFF"
              strokeWidth="3.5"
              fill="transparent"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, ease: "easeInOut" }}
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="w-full h-full rounded-full border-[2.5px] border-zinc-500 bg-transparent flex items-center justify-center"
          >
            <ArrowUp size={16} className="text-zinc-500" strokeWidth={3.5} />
          </motion.div>
        )}
        
        {/* Square in center while sending */}
        {status === 'sending' && (
             <motion.div
             initial={{ opacity: 0, scale: 0.5 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.2, type: "spring" }}
             className="absolute inset-0 flex items-center justify-center"
           >
             <div className="w-2.5 h-2.5 bg-[#007AFF] rounded-[1px]" />
           </motion.div>
        )}
      </div>
    </div>
  )
}
