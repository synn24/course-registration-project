'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/lib/hooks/useAuth'
import { Loader2 } from 'lucide-react'

interface AuthGuardProps {
  children: React.ReactNode
  allowedRoles?: ('student' | 'hod' | 'staff' | 'admin')[]
}

export default function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { isAuthenticated, loading, profile } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthorized, setIsAuthorized] = useState(false)

  useEffect(() => {
    if (loading) return
    
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=${encodeURIComponent(pathname)}`)
      return
    }
    
    if (isAuthenticated && !profile) {
      return // Profile might still be loading
    }
    
    if (isAuthenticated && profile) {
      // Check if user has the required role
      if (!allowedRoles || allowedRoles.includes(profile.role)) {
        setIsAuthorized(true)
      } else {
        // Redirect based on role
        switch (profile.role) {
          case 'student':
            router.push('/student/dashboard')
            break
          case 'hod':
            router.push('/hod/dashboard')
            break
          case 'staff':
            // Staff needs department_id for proper routing
            router.push(`/staff/dashboard?dept=${profile.department_id || ''}`)
            break
          case 'admin':
            router.push('/admin/dashboard')
            break
          default:
            router.push('/auth/login')
        }
      }
    }
  }, [loading, isAuthenticated, profile, router, pathname, allowedRoles])
  
  // Check if the current path matches the user's role
  useEffect(() => {
    if (!profile || loading) return
    
    // If user is on a page that doesn't match their role, redirect them
    const isHodPath = pathname.startsWith('/hod')
    const isStaffPath = pathname.startsWith('/staff')
    const isStudentPath = pathname.startsWith('/student')
    const isAdminPath = pathname.startsWith('/admin')
    
    if (isHodPath && profile.role !== 'hod') {
      router.push(`/${profile.role}/dashboard`)
    } else if (isStaffPath && profile.role !== 'staff') {
      router.push(`/${profile.role}/dashboard`)
    } else if (isStudentPath && profile.role !== 'student') {
      router.push(`/${profile.role}/dashboard`)
    } else if (isAdminPath && profile.role !== 'admin') {
      router.push(`/${profile.role}/dashboard`)
    }
  }, [profile, pathname, router, loading])

  if (loading || (isAuthenticated && !profile)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
        <p className="text-gray-600">Verifying your account...</p>
      </div>
    )
  }

  return isAuthorized ? <>{children}</> : null
} 