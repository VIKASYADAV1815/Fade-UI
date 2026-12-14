'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Bell, BellOff } from 'lucide-react'

interface RingSilentProps {
  mode: 'ring' | 'silent'
}

export function RingSilent({ mode }: RingSilentProps) {
  const isSilent = mode === 'silent'

  return (
    <div className="w-full h-full flex items-center justify-between px-3 bg-black text-white font-sans">
      {/* Left: Icon (Capsule for both Silent and Ring) */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{
          scale: 1,
          opacity: 1,
          rotate: isSilent ? [0, -20, 20, -10, 10, -5, 5, 0] : [0, -10, 10, -5, 5, 0], // More intense haptic shake
        }}
        transition={{
          type: 'spring',
          stiffness: 500,
          damping: 15, // Lower damping for more "vibration"
          rotate: { duration: 0.6, ease: 'easeInOut' },
        }}
        className={`flex items-center justify-center shrink-0 w-12 h-8 rounded-full ${
          isSilent
            ? 'bg-[#FF3B30] text-white' // Red for Silent
            : 'bg-neutral-600 text-neutral-200' // Gray for Ring
        }`}
      >
        {isSilent ? (
          <BellOff size={16} fill="currentColor" strokeWidth={2.5} />
        ) : (
          <Bell size={16} fill="currentColor" strokeWidth={2.5} />
        )}
      </motion.div>

      {/* Right: Text Information */}
      <div className="flex items-center justify-end mr-2">
        <span className={`text-[15px] font-semibold leading-tight ${isSilent ? 'text-[#FF3B30]' : 'text-neutral-200'}`}>
          {isSilent ? 'Silent' : 'Ring'}
        </span>
      </div>
    </div>
  )
}
