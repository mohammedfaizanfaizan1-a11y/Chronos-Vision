import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Eye } from 'lucide-react'

const steps = [
  'Initializing database…',
  'Loading face detection model…',
  'Loading landmark model…',
  'Loading recognition model…',
  'Ready!',
]

export function ModelLoadingScreen() {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStep(s => {
        if (s < steps.length - 1) return s + 1
        clearInterval(interval)
        return s
      })
    }, 900)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0f1e] gap-8">
      {/* Logo */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center glow-accent animate-float">
            <Eye className="w-10 h-10 text-white" />
          </div>
          {/* Pulse rings */}
          <span className="absolute inset-0 rounded-2xl border-2 border-indigo-500 opacity-75 animate-ping" />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Chronos Vision</h1>
          <p className="text-indigo-400 text-sm mt-1">AI Face Recognition Attendance</p>
        </div>
      </motion.div>

      {/* Progress */}
      <div className="w-64 space-y-3">
        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-indigo-500 rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <p className="text-center text-slate-400 text-sm">{steps[step]}</p>
      </div>
    </div>
  )
}
