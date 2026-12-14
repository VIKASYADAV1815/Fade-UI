import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Navigation as NavIcon, ArrowLeft, MapPin } from 'lucide-react'

interface NavigationProps {
  step: 0 | 1 | 2
}

export function Navigation({ step }: NavigationProps) {
  // Step 0: Compact (10m Turn) - Image 3
  // Step 1: Expanded Turn (Turn left onto Post Office Rd) - Image 1
  // Step 2: Expanded Trip (Drive 28 min) - Image 2

  return (
    <div className="w-full h-full relative flex items-center justify-center text-white overflow-hidden font-sans">
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div 
            key="step-0"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 flex items-center justify-between w-full px-4"
          >
            <div className="flex items-center gap-3">
              <ArrowLeft className="w-5 h-5 text-white" strokeWidth={3} />
            </div>
            <span className="font-medium text-base text-neutral-200">10 m</span>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 w-full h-full p-6 flex flex-col justify-between"
          >
            <div className="flex items-start gap-4">
              <div className="mt-1 bg-neutral-800 rounded-full p-2">
                <ArrowLeft className="w-8 h-8 text-white" strokeWidth={3} />
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-bold">10 m</span>
                <span className="text-2xl font-bold leading-snug mt-1 text-gray-100 w-full max-w-[240px]">
                  Turn left onto Post Office Rd
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 w-full h-full p-6 flex flex-col justify-between"
          >
            <div className="flex justify-between items-start">
              <div className="flex flex-col">
                <span className="text-2xl font-bold">Drive 28 min (14 km)</span>
                <span className="text-gray-400 mt-1 font-medium">Arrive 9:26 PM · Garhi Cantt</span>
              </div>
              <div className="w-8 h-8 flex items-center justify-center shrink-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 232597 333333"
                  className="w-full h-full"
                  shapeRendering="geometricPrecision"
                  textRendering="geometricPrecision"
                  imageRendering="optimizeQuality"
                  fillRule="evenodd"
                  clipRule="evenodd"
                >
                  <path
                    d="M151444 5419C140355 1916 128560 0 116311 0 80573 0 48591 16155 27269 41534l54942 46222 69232-82338z"
                    fill="#1a73e8"
                  />
                  <path
                    d="M27244 41534C10257 61747 0 87832 0 116286c0 21876 4360 39594 11517 55472l70669-84002-54942-46222z"
                    fill="#ea4335"
                  />
                  <path
                    d="M116311 71828c24573 0 44483 19910 44483 44483 0 10938-3957 20969-10509 28706 0 0 35133-41786 69232-82313-14089-27093-38510-47936-68048-57286L82186 87756c8166-9753 20415-15928 34125-15928z"
                    fill="#4285f4"
                  />
                  <path
                    d="M116311 160769c-24573 0-44483-19910-44483-44483 0-10863 3906-20818 10358-28555l-70669 84027c12072 26791 32159 48289 52851 75381l85891-102122c-8141 9628-20339 15752-33948 15752z"
                    fill="#fbbc04"
                  />
                  <path
                    d="M148571 275014c38787-60663 84026-88210 84026-158728 0-19331-4738-37552-13080-53581L64393 247140c6578 8620 13206 17793 19683 27900 23590 36444 17037 58294 32260 58294 15172 0 8644-21876 32235-58320z"
                    fill="#34a853"
                  />
                </svg>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="flex items-center gap-3 mt-4 w-full">
               <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-900/20">
                 <NavIcon className="w-4 h-4 text-white fill-current" />
               </div>
               <div className="h-2 flex-1 bg-gray-800 rounded-full overflow-hidden relative">
                 <div className="absolute inset-y-0 left-0 w-[65%] bg-blue-500 rounded-full" />
               </div>
               <div className="w-3 h-3 rounded-full border-[2px] border-neutral-500 bg-black shrink-0" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
