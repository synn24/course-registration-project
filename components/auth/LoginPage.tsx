'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AuthNavbar from '@/components/layout/AuthNavbar'
import LoginForm from '@/components/forms/LoginForm'
import AdmissionsCard from '@/components/auth/AdmissionsCard'

type UserType = 'student' | 'staff' | 'admin'

export default function LoginPage() {
  const [selectedUserType, setSelectedUserType] = useState<UserType>('student')

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthNavbar 
        selectedUserType={selectedUserType} 
        onUserTypeChange={setSelectedUserType} 
      />
      
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center min-h-[calc(100vh-120px)]">
          {/* Left Column - Login Form */}
          <div className="flex justify-center lg:justify-end">
            <div className="w-full max-w-md">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedUserType}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ 
                    duration: 0.3, 
                    ease: [0.4, 0.0, 0.2, 1] 
                  }}
                >
                  <LoginForm userType={selectedUserType} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right Column - Admissions Card */}
          <div className="flex justify-center lg:justify-start">
            <AdmissionsCard />
          </div>
        </div>
      </div>
    </div>
  )
}