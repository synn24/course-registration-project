'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

type UserType = 'student' | 'staff' | 'admin'

interface NavbarProps {
  selectedUserType: UserType
  onUserTypeChange: (userType: UserType) => void
}

export default function AuthNavbar({ selectedUserType, onUserTypeChange }: NavbarProps) {
  const navItems = [
    { id: 'student' as UserType, label: 'Student' },
    { id: 'staff' as UserType, label: 'Staff' },
    { id: 'admin' as UserType, label: 'Admin' },
    { id: 'application', label: 'Application' },
    { id: 'contact', label: 'Contact' },
  ]

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <div className="flex-shrink-0">
            <span className="text-xl font-bold text-gray-900">Portal</span>
          </div>

          {/* Navigation Items */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              {navItems.map((item) => {
                const isUserType = ['student', 'staff', 'admin'].includes(item.id)
                const isSelected = selectedUserType === item.id
                
                return (
                  <div key={item.id} className="relative">
                    <button
                      onClick={() => {
                        if (isUserType) {
                          onUserTypeChange(item.id as UserType)
                        }
                      }}
                      className={`px-3 py-2 text-sm font-medium transition-colors duration-200 relative ${
                        isSelected
                          ? 'text-indigo-600'
                          : isUserType
                          ? 'text-gray-600 hover:text-indigo-600'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {item.label}
                      
                      {/* Active indicator */}
                      {isSelected && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"
                          initial={false}
                          transition={{ 
                            type: "spring", 
                            stiffness: 500, 
                            damping: 30 
                          }}
                        />
                      )}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-gray-600 hover:text-gray-900 focus:outline-none">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}