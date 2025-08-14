'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import Image from 'next/image'

export default function AdmissionsCard() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="w-full max-w-md mx-auto"
    >
      <div className="relative bg-indigo-700 rounded-3xl p-8 text-white shadow-xl overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/20 to-transparent"></div>
          <div className="absolute top-4 right-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-4 left-4 w-24 h-24 bg-white/10 rounded-full blur-lg"></div>
        </div>

        {/* Header with Logos */}
        <div className="relative z-10 mb-6">
          <div className="flex items-center justify-between mb-4">
            {/* Left Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">FP</span>
                </div>
              </div>
            </div>
            
            {/* Right Logo */}
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">FU</span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <h3 className="text-sm font-medium mb-1 opacity-90">
              THE FEDERAL POLYTECHNIC OFFA IN
            </h3>
            <h3 className="text-sm font-medium mb-1 opacity-90">
              AFFILIATION WITH FEDERAL
            </h3>
            <h3 className="text-sm font-medium opacity-90">
              UNIVERSITY OF TECHNOLOGY MINNA
            </h3>
          </div>
        </div>

        {/* Megaphone Icon */}
        <motion.div
          initial={{ rotate: -10, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
          className="flex justify-center mb-6"
        >
          <div className="relative">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 text-yellow-400 drop-shadow-lg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full animate-pulse"></div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="relative z-10 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-3xl font-bold mb-2"
          >
            Admissions Alert:
          </motion.h1>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="text-2xl font-bold mb-6"
          >
            2025/2026 Intake Begins!
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="text-sm opacity-90 leading-relaxed mb-8"
          >
            Admission into the affiliated B.Eng/B.Tech Degree programmes in The Federal Polytechnic Offa for 2025/2026 academic session is currently on.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <Button
              className="w-full bg-white/20 hover:bg-white/30 text-white border border-white/30 backdrop-blur-sm py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105"
            >
              Apply Now
            </Button>
          </motion.div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-1/2 left-0 w-2 h-16 bg-gradient-to-b from-transparent via-white/20 to-transparent rounded-r-full"></div>
        <div className="absolute top-1/2 right-0 w-2 h-16 bg-gradient-to-b from-transparent via-white/20 to-transparent rounded-l-full"></div>
      </div>
    </motion.div>
  )
}