'use client'

import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import Header from '@/components/layout/Header'
import Sidebar from '@/components/layout/Sidebar'
import AuthGuard from '@/components/layout/AuthGuard'

interface StudentLayoutProps {
  children: React.ReactNode
}

export default function StudentLayout({ children }: StudentLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  return (
    <>

      <AuthGuard allowedRoles={['student']}>
        <div className="min-h-screen bg-gray-50 flex">
          {/* Mobile sidebar overlay */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 md:hidden">
              <div className="fixed inset-0 bg-black/20" onClick={() => setMobileMenuOpen(false)} />
              <div className="fixed top-0 left-0 bottom-0 w-64 bg-white shadow-xl">
                <Sidebar 
                  isMobile={true} 
                  onMenuItemClick={() => setMobileMenuOpen(false)}
                  collapsed={false}
                  setCollapsed={() => {}}
                />
              </div>
            </div>
          )}

          {/* Desktop Sidebar */}
          <div className="hidden md:block">
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
          </div>
          
          {/* Main Content */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Mobile menu button */}
            <div className="md:hidden sticky top-0 z-30 bg-white border-b border-gray-200 p-4">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>

            <Header title="Student Dashboard" />
            <main className="flex-1 overflow-auto p-4 lg:p-6">
              <div className="max-w-full lg:max-w-6xl xl:max-w-7xl 2xl:max-w-none mx-auto">
                {children}
              </div>
            </main>
          </div>
        </div>
      </AuthGuard>
    </>
  )
}