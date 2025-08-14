'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Megaphone, Sparkles, Calendar, GraduationCap } from 'lucide-react'
import Image from 'next/image'

export default function AdmissionsCard() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="w-full max-w-md mx-auto"
    >
      <div className="relative bg-white rounded-3xl p-8 shadow-2xl border border-gray-100 overflow-hidden">
        {/* Modern Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-indigo-50 via-purple-50 to-transparent rounded-full blur-3xl opacity-60"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-blue-50 via-indigo-50 to-transparent rounded-full blur-2xl opacity-40"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-full blur-xl opacity-30"></div>
        </div>

        {/* Floating Elements */}
        <motion.div
          animate={{ 
            y: [-5, 5, -5],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ 
            duration: 6, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="absolute top-6 right-6 text-indigo-300"
        >
          <Sparkles className="w-6 h-6" />
        </motion.div>

        <motion.div
          animate={{ 
            y: [5, -5, 5],
            rotate: [0, -3, 3, 0]
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: 1 
          }}
          className="absolute bottom-6 right-8 text-purple-300"
        >
          <GraduationCap className="w-5 h-5" />
        </motion.div>

        {/* Header with Logos */}
        <div className="relative z-10 mb-8">
          <div className="flex items-center justify-between mb-6">
            {/* Left Logo - FEDPOFFA */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center border border-gray-100"
            >
              <Image 
                src="/fedpoffa.png" 
                alt="FEDPOFFA Logo" 
                width={48} 
                height={48}
                className="object-contain"
              />
            </motion.div>
            
            {/* Right Logo - FUTMINNA */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="w-16 h-16 bg-indigo-800 rounded-2xl shadow-lg flex items-center justify-center border border-gray-100"
            >
              <Image 
                src="/futminna.png" 
                alt="FUTMINNA Logo" 
                width={48} 
                height={48}
                className="object-contain"
              />
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
              <Calendar className="w-3 h-3" />
              Partnership Program
            </div>
            <h3 className="text-sm font-medium text-gray-600 leading-relaxed">
              THE FEDERAL POLYTECHNIC OFFA IN<br />
              AFFILIATION WITH FEDERAL<br />
              UNIVERSITY OF TECHNOLOGY MINNA
            </h3>
          </motion.div>
        </div>

        {/* Megaphone Icon */}
        <motion.div
          initial={{ rotate: -10, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ delay: 0.6, type: "spring", stiffness: 200 }}
          className="flex justify-center mb-8"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full blur-lg opacity-20 scale-110"></div>
            <div className="relative bg-gradient-to-r from-indigo-500 to-purple-600 p-4 rounded-full shadow-lg">
              <Image 
                src="/megaphone.png" 
                alt="Megaphone" 
                width={48} 
                height={48}
                className="object-contain filter brightness-0 invert"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const megaphoneIcon = document.getElementById('megaphone-fallback');
                  if (megaphoneIcon) megaphoneIcon.style.display = 'block';
                }}
              />
              <Megaphone id="megaphone-fallback" className="w-12 h-12 text-white hidden" />
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mb-6"
          >
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Admissions Now Open
            </h1>
            <div className="flex items-center justify-center gap-2 text-2xl font-bold text-gray-800">
              <span>2025/2026</span>
              <span className="text-indigo-500">•</span>
              <span>Academic Session</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mb-8"
          >
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                B.Eng/B.Tech Degree Programs
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Join our prestigious affiliated degree programmes at The Federal Polytechnic Offa. 
                Applications for the 2025/2026 academic session are now being accepted.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <Button
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-semibold text-base transition-all duration-300 hover:scale-105 hover:shadow-lg shadow-indigo-200"
            >
              Start Your Application
            </Button>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
              className="text-xs text-gray-500 mt-4"
            >
              Secure your future with quality education
            </motion.p>
          </motion.div>
        </div>

        {/* Bottom accent line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"></div>
      </div>
    </motion.div>
  )
}