'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Radar } from 'lucide-react'

export function FindMy() {
  return (
    <div className="w-full h-full px-2 flex items-center justify-between text-white font-sans">
      {/* Left: Green Radar Icon */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-[#2ED158]/20 shrink-0">
          <div className="w-5 h-5 bg-[#2ED158] rounded-full flex items-center justify-center z-10">
            <Radar size={12} className="text-black fill-current animate-spin-slow" />
          </div>
          {/* Pulsing ring */}
          <motion.div
            className="absolute inset-0 rounded-full border border-[#2ED158]"
            animate={{ scale: [1, 1.4], opacity: [0.8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
          />
        </div>

        {/* Text */}
        <div className="flex flex-col justify-center">
          <span className="text-neutral-400 text-[10px] font-medium leading-none">Find My</span>
          <span className="text-white text-[13px] font-semibold leading-tight mt-0.5">iPhone vikas</span>
        </div>
      </div>

      {/* Right: Distance/Direction */}
      <div className="flex items-center gap-2 pr-2">
        <span className="text-[#2ED158] text-[13px] font-bold">Now</span>
      </div>
    </div>
  )
}
