'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from './Navbar'
import LoginForm from './LoginForm'
import AdmissionsCard from './AdmissionsCard'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/hooks/useAuth'
import { Loader2 } from 'lucide-react'

export type UserType = 'student' | 'staff' | 'admin' | 'hod'

export default function LoginPage() {
  const [selectedUserType, setSelectedUserType] = useState<UserType>('student')
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectPath = searchParams.get('redirect') || ''
  const { isAuthenticated, isStudent, isHod, isStaff, loading: authLoading, profile } = useAuth()

  // Check if user is already authenticated and redirect accordingly
  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      if (redirectPath) {
        router.push(redirectPath)
      } else if (isStudent) {
        router.push('/student/dashboard')
      } else if (isHod) {
        router.push('/hod/dashboard')
      } else if (isStaff && profile?.department_id) {
        router.push(`/staff/dashboard?dept=${profile.department_id.toLowerCase()}`)
      }
    }
  }, [isAuthenticated, authLoading, isStudent, isHod, isStaff, profile, router, redirectPath])

  // If checking authentication status, show loading spinner
  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
          <p className="text-lg text-gray-600">Checking authentication status...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar 
        selectedUserType={selectedUserType} 
        onUserTypeChange={setSelectedUserType} 
      />
      
      <div className="container mx-auto px-4 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 xl:gap-16 items-center min-h-[calc(100vh-120px)]">
          {/* Left Column - Login Form */}
          <div className="flex justify-center lg:justify-end order-2 lg:order-1">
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
          <div className="flex justify-center lg:justify-start order-1 lg:order-2">
            <div className="w-full max-w-md lg:max-w-lg">
              <AdmissionsCard />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}