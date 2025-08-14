'use client'

import { ReactNode, useState } from 'react'
import { Menu, X } from 'lucide-react'
import Header from './Header'
import Sidebar from './Sidebar'

interface DashboardLayoutProps {
  children: ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-black/20" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed top-0 left-0 bottom-0 w-64 bg-white shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <span className="text-lg font-semibold">Menu</span>
              <button onClick={() => setMobileMenuOpen(false)}>
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="overflow-y-auto">
              <Sidebar
                isMobile={true}
                onMenuItemClick={() => setMobileMenuOpen(false)}
                collapsed={false}
                setCollapsed={() => {}}
              />
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <Sidebar collapsed={false} setCollapsed={() => {}} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile menu button */}
        <div className="md:hidden bg-white border-b border-gray-200 p-4">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        <Header />
        <main className="flex-1 p-4 lg:p-6 overflow-x-auto">
          <div className="max-w-full lg:max-w-6xl xl:max-w-7xl 2xl:max-w-none mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}