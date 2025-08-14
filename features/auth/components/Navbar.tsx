'use client'

import { useState } from 'react'
import { UserType } from './LoginPage'
import { Menu, X } from 'lucide-react'
import { FutminnaLogo } from '@/components/ui/futminna-logo'
import { FedpoffaLogo } from '@/components/ui/fedpoffa-logo'

interface NavbarProps {
  selectedUserType: UserType
  onUserTypeChange: (userType: UserType) => void
}

export default function Navbar({ selectedUserType, onUserTypeChange }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  const navItems = [
    { id: 'student' as UserType, label: 'Student' },
    { id: 'staff' as UserType, label: 'Staff' },
    { id: 'hod' as UserType, label: 'HOD' },
    { id: 'admin' as UserType, label: 'Admin' },
    { id: 'application', label: 'Application' },
    { id: 'contact', label: 'Contact' },
  ]

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between h-14 lg:h-16">
          {/* Logo/Brand */}
          <div className="flex items-center gap-4">
            {/* <span className="text-lg lg:text-xl font-bold text-gray-900">Portal</span> */}
            <FutminnaLogo className="h-12 w-12" showText={false}/>
            <FedpoffaLogo className="h-12 w-12" showText={false}/>
          </div>

          {/* Desktop Navigation Items */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-6 lg:space-x-8">
              {navItems.map((item) => {
                const isUserType = ['student', 'staff', 'hod', 'admin'].includes(item.id)
                const isActive = isUserType && selectedUserType === item.id
                
                return (
                  <button
                    key={item.id}
                    onClick={() => isUserType && onUserTypeChange(item.id as UserType)}
                    className={`px-3 py-2 rounded-md text-sm lg:text-base font-medium transition-colors ${
                      isActive
                        ? 'text-indigo-600 bg-indigo-50'
                        : isUserType
                        ? 'text-gray-700 hover:text-indigo-600 hover:bg-indigo-50'
                        : 'text-gray-700 hover:text-gray-900'
                    }`}
                    disabled={!isUserType}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => {
                const isUserType = ['student', 'staff', 'hod', 'admin'].includes(item.id)
                const isActive = isUserType && selectedUserType === item.id
                
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (isUserType) {
                        onUserTypeChange(item.id as UserType)
                        setMobileMenuOpen(false)
                      }
                    }}
                    className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${
                      isActive
                        ? 'text-indigo-600 bg-indigo-50'
                        : isUserType
                        ? 'text-gray-700 hover:text-indigo-600 hover:bg-indigo-50'
                        : 'text-gray-700 hover:text-gray-900'
                    }`}
                    disabled={!isUserType}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}