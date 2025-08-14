'use client'

import dynamic from 'next/dynamic'
import { Loader2 } from 'lucide-react'

// Dynamically import the LoginPage component with no SSR to avoid hydration issues
const LoginPage = dynamic(() => import('@/features/auth/components/LoginPage'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
        <p className="text-lg text-gray-600">Loading login page...</p>
      </div>
    </div>
  )
})

export default function AuthLoginPage() {
  return <LoginPage />
}