'use client'

import React from 'react'
import { motion } from 'framer-motion'

const USER_ICON_PATH = 'https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg'
const JAPAN_IMAGE_PATH = 'https://i.postimg.cc/3xgQH76g/Whats-App-Image-2026-02-19-at-8-23-43-PM.jpg'

const CUSTOM_SVG_PATH =
  'M245.089 398.614C238.706 404.993 228.716 406.384 221.532 400.924C203.536 387.245 189.405 368.982 180.699 347.924C170.034 322.127 168.094 293.551 175.175 266.549C182.256 239.547 197.97 215.6 219.923 198.357C241.876 181.114 268.864 171.52 296.775 171.038C324.686 170.555 351.989 179.21 374.525 195.684C397.061 212.158 413.594 235.547 421.605 262.288C429.615 289.029 428.664 317.655 418.897 343.806C411.012 364.916 397.731 383.478 380.5 397.709C373.258 403.691 362.781 402.418 356.139 395.776C346.376 386.014 349.309 369.308 359.107 359.581C366.113 352.625 371.91 344.457 376.18 335.396C384.498 317.745 386.515 297.776 381.894 278.817C377.274 259.859 366.296 243.057 350.79 231.211C335.284 219.365 316.186 213.192 296.68 213.719C277.174 214.247 258.438 221.444 243.595 234.111C228.752 246.777 218.698 264.149 215.109 283.329C211.521 302.509 214.615 322.34 223.875 339.516C228.413 347.934 234.298 355.465 241.238 361.845C251.62 371.389 255.064 388.646 245.089 398.614ZM108.636 395.393C93.5092 365.514 85.64 332.49 85.6667 299C85.6667 181.176 181.176 85.6666 299 85.6666C416.824 85.6666 512.333 181.176 512.333 299C512.364 331.762 504.836 364.09 490.336 393.469C478.552 417.342 462.422 438.746 442.826 456.608C435.051 463.695 423.173 462.831 415.734 455.393C406.566 446.224 407.91 431.055 417.257 422.068C437.294 402.805 452.417 378.845 461.153 352.197C472.472 317.664 472.474 280.419 461.156 245.886C449.838 211.352 427.793 181.333 398.23 160.199C368.667 139.064 333.129 127.918 296.791 128.384C260.453 128.849 225.213 140.901 196.2 162.786C167.188 184.67 145.919 215.244 135.489 250.056C125.06 284.868 126.015 322.101 138.215 356.332C147.986 383.746 164.559 408.089 186.231 427.16C194.649 434.567 195.963 447.733 188.035 455.661C178.442 464.57 163.411 463.831 154.875 453.905C138.22 434.536 113.598 405.195 108.636 395.393ZM125.299 518.409C117.678 526.035 105.479 526.76 97.5143 519.494C69.2632 493.717 46.1901 462.703 29.6113 428.11C10.2986 387.811 0.292573 343.687 0.333376 299C0.333376 134.051 134.051 0.333313 299 0.333313C463.949 0.333313 597.667 134.051 597.667 299C597.667 384.663 561.618 461.87 503.865 516.328C495.925 523.815 483.545 523.182 475.828 515.466C466.919 506.556 467.792 491.925 476.861 483.178C498.7 462.114 516.661 437.283 529.843 409.815C546.44 375.233 555.038 337.358 555 299C555 157.624 440.376 43 299 43C157.624 43 43 157.624 43 299C42.9647 338.086 51.8947 376.66 69.1033 411.753C82.7813 439.647 101.4 464.752 123.992 485.883C133.291 494.581 134.299 509.402 125.299 518.409Z'

export function AirDrop() {
  return (
    <div className="w-full h-full p-4 flex flex-col justify-between">
      {/* Top Row: Icon + Text + Preview */}
      <div className="flex items-center justify-between w-full h-[60px]">
        {/* Left: Custom SVG Icon */}
        <div className="flex items-center gap-2">
          <div className="relative w-12 h-12 flex items-center justify-center">
            <svg viewBox="0 0 600 600" className="w-full h-full text-[#007AFF] fill-current">
              <path d={CUSTOM_SVG_PATH} />
            </svg>
            {/* User Avatar Overlay - Bottom Right */}
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full overflow-hidden border-2 border-black bg-white">
              <img
                src={USER_ICON_PATH}
                alt="User"
                className="w-full h-full object-cover"
                onError={(e) => {
                  ;(e.target as HTMLImageElement).src = 'https://github.com/shadcn.png'
                }}
              />
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <span className="text-[14px] text-neutral-400 font-medium tracking-wide leading-none mb-1.5">
              AirDrop
            </span>
            <span className="text-[14px] font-normal text-white leading-tight">
              vikas wants to share
              <br />
              <span className="text-white/60">18 photos...</span>
            </span>
          </div>
        </div>

        {/* Right: Preview Image - Square Shape */}
        <div className="w-[75px] h-[75px] rounded-[18px] overflow-hidden bg-neutral-800 border border-white/10 relative shadow-md shrink-0 ml-auto mt-4">
          <img
            src={JAPAN_IMAGE_PATH}
            alt="Japan Preview"
            className="w-full h-full object-cover"
            onError={(e) => {
              // Fallback if image fails
              ;(e.target as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80'
            }}
          />
        </div>
      </div>

      {/* Bottom Row: Buttons */}
      <div className="flex items-center gap-2 mt-1">
        <button className="flex-1 py-2.5 px-4 rounded-[16px] bg-neutral-800 hover:bg-neutral-700 text-white font-medium text-sm transition-colors">
          Decline
        </button>
        <button className="flex-1 py-2.5 px-4 rounded-[16px] bg-[#007AFF] hover:bg-[#0063CC] text-white font-medium text-sm transition-colors">
          Accept
        </button>
      </div>
    </div>
  )
}
