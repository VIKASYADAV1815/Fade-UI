'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { SkipBack, SkipForward, Pause, Play } from 'lucide-react'

export function Music() {
  const [isPlaying, setIsPlaying] = useState(true)
  const [currentTime, setCurrentTime] = useState(3) // Start at 00:03
  const totalDuration = 180 // 3 minutes total

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => (prev < totalDuration ? prev + 1 : 0))
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isPlaying])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return {
      m: mins,
      s: secs.toString().padStart(2, '0'),
    }
  }

  const formatRemainingTime = (current: number, total: number) => {
    const remaining = total - current
    const mins = Math.floor(remaining / 60)
    const secs = remaining % 60
    return {
      m: mins,
      s: secs.toString().padStart(2, '0'),
    }
  }

  const progress = (currentTime / totalDuration) * 100
  const elapsed = formatTime(currentTime)
  const remaining = formatRemainingTime(currentTime, totalDuration)

  return (
    <div className="w-full h-full p-5 flex flex-col justify-between font-sans relative overflow-hidden text-white">
      {/* Background Gradient Blur (Optional aesthetic touch) */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[50px] rounded-full pointer-events-none" />

      {/* Top Section: Art + Info + Waveform */}
      <div className="flex items-center justify-between w-full mt-2 pl-2">
        <div className="flex items-center gap-4">
          {/* Album Art (Larger) */}
          <div className="w-[70px] h-[70px] rounded-2xl overflow-hidden shadow-lg shrink-0 mb-2  ml-2">
            <img
              src="https://i1.sndcdn.com/artworks-000132598634-ui94jo-t1080x1080.jpg"
              alt="Album Art"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Text Info */}
          <div className="flex flex-col justify-center">
            <span className="text-white font-semibold text-[17px] leading-tight">
              Steal My Girl
            </span>
            <span className="text-neutral-400 text-[14px] font-medium leading-tight mt-1">
              One Direction
            </span>
          </div>
        </div>

        {/* Blue Waveform Animation */}
        <div className="flex items-center gap-[3px] h-6 mr-1">
          {[...Array(5)].map((_, i) => (
            <MusicWaveBar key={i} index={i} isPlaying={isPlaying} />
          ))}
        </div>
      </div>

      {/* Middle: Progress Bar with Side-by-Side Numbers */}
      <div className="w-full flex items-center gap-3 mt-1">
        <div className="text-[12px] font-medium text-neutral-400 tabular-nums w-[35px] flex justify-end">
          {elapsed.m}:{elapsed.s}
        </div>
        
        <div className="flex-1 h-1.5 bg-neutral-800 rounded-full overflow-hidden relative">
          <motion.div
            className="h-full bg-neutral-400 rounded-full"
            layout
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ type: 'tween', ease: 'linear', duration: 1 }}
          />
        </div>

        <div className="text-[12px] font-medium text-neutral-400 tabular-nums w-[40px] flex justify-start">
          -{remaining.m}:{remaining.s}
        </div>
      </div>

      {/* Bottom: Controls */}
      <div className="flex items-center justify-center gap-10 mb-1">
        <button className="text-white hover:text-white/80 transition-colors">
          <SkipBack size={28} fill="currentColor" />
        </button>
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="text-white hover:scale-110 transition-transform">
          {isPlaying ? (
            <Pause size={36} fill="currentColor" />
          ) : (
            <Play size={36} fill="currentColor" />
          )}
        </button>
        <button className="text-white hover:text-white/80 transition-colors">
          <SkipForward size={28} fill="currentColor" />
        </button>
      </div>
    </div>
  )
}

function MusicWaveBar({ index, isPlaying }: { index: number; isPlaying: boolean }) {
  return (
    <motion.div
      className="w-[4px] bg-[#007AFF] rounded-full"
      animate={
        isPlaying
          ? {
              height: ['30%', '100%', '30%'],
            }
          : { height: '30%' }
      }
      transition={{
        duration: 0.6,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
        delay: index * 0.1,
      }}
      style={{ height: '30%' }}
    />
  )
}
