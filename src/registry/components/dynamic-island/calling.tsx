'use client'

import React from 'react'
import { Phone } from 'lucide-react'

export function Calling() {
  return (
    <div className="w-full h-full flex items-center justify-between px-4 bg-black text-white">
      {/* Left: Avatar + Info */}
      <div className="flex items-center gap-3">
        <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-600 border border-white/10">
          <img
            src="https://i.pinimg.com/736x/49/44/84/494484ac21ca4749ee6306401b46f344.jpg"
            alt="Contact"
            className="w-full h-full object-cover"
            onError={(e) => {
              ;(e.target as HTMLImageElement).src = 'https://github.com/shadcn.png'
            }}
          />
        </div>
        <div className="flex flex-col justify-center items-start">
          <span className="text-xs text-gray-400 leading-tight">iPhone</span>
          <span className="text-lg text-white font-semibold leading-tight">Virat Kohli</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-6 z-20">
        <button className="w-14 h-14 rounded-full bg-[#FF3B30] flex items-center justify-center text-white transition-all shadow-lg hover:brightness-110 active:scale-95 border-none outline-none">
          <Phone size={28} fill="currentColor" strokeWidth={0} className="rotate-[135deg]" />
        </button>
        <button className="w-14 h-14 rounded-full bg-[#34C759] flex items-center justify-center text-white transition-all shadow-lg hover:brightness-110 active:scale-95 border-none outline-none">
          <Phone size={28} fill="currentColor" strokeWidth={0} />
        </button>
      </div>
    </div>
  )
}
