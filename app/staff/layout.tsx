'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import Header from '@/components/layout/Header'
import Sidebar from '@/components/layout/Sidebar'
import AuthGuard from '@/components/layout/AuthGuard'
import { useAuth } from '@/lib/hooks/useAuth'
import { supabase } from '@/lib/supabase/client'

interface StaffLayoutProps {
  children: React.ReactNode
}

export default function StaffLayout({ children }: StaffLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const searchParams = useSearchParams()
  const { profile } = useAuth()
  const [departmentName, setDepartmentName] = useState('Department Staff')
  
  const department = profile?.department_id || searchParams.get('dept') || 'staff'
  
  useEffect(() => {
    const fetchDepartmentInfo = async () => {
      if (!department) return
      
      try {
        const { data, error } = await supabase
          .from('departments')
          .select('name')
          .eq('id', department)
          .single()
          
        if (error) {
          console.error('Error fetching department:', error)
          setDepartmentName(getDepartmentNameFallback(department))
        } else if (data) {
          setDepartmentName(`${data.name} Department`)
        }
      } catch (error) {
        console.error('Error fetching department info:', error)
        setDepartmentName(getDepartmentNameFallback(department))
      }
    }
    
    fetchDepartmentInfo()
  }, [department])

  function getDepartmentNameFallback(dept: string) {
    switch (dept.toLowerCase()) {
      case 'library': return 'Library Department'
      case 'bursary': return 'Bursary Department'
      case 'security': return 'Security Department'
      case 'sport': return 'Sport Department'
      case 'student-affairs': return 'Student Affairs Department'
      case 'ict': return 'ICT Department'
      default: return 'Department Staff'
    }
  }

  const navItems = [
    { name: 'Dashboard', href: `/staff/dashboard?dept=${department}`, icon: 'dashboard' },
    { name: 'Pending Requests', href: `/staff/clearance?dept=${department}`, icon: 'clipboard' },
    { name: 'Reviewed Requests', href: `/staff/history?dept=${department}`, icon: 'history' },
    { name: 'Profile Settings', href: `/staff/settings?dept=${department}`, icon: 'settings' }
  ]
  
  // Create user info from profile data instead of mock data
  const userInfo = {
    name: profile ? `${profile.first_name || ''} ${profile.middle_name || ''} ${profile.last_name || ''}`.replace(/\s+/g, ' ').trim() : 'Loading...',
    role: departmentName,
    image: profile?.avatar_url || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
  }

  return (
    <AuthGuard allowedRoles={['staff']}>
      <div className="min-h-screen bg-gray-50 flex">
        {/* Mobile sidebar overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="fixed inset-0 bg-black/20" onClick={() => setMobileMenuOpen(false)} />
            <div className="fixed top-0 left-0 bottom-0 w-64 bg-white shadow-xl">
              <Sidebar 
                items={navItems} 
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
          <div className="h-screen sticky top-0 w-64">
            <Sidebar items={navItems} collapsed={collapsed} setCollapsed={setCollapsed} />
          </div>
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

          {/* Fixed header */}
          <div className="sticky top-0 z-30">
            <Header title="Final Year Clearance" user={userInfo} />
          </div>
          
          {/* Scrollable main content */}
          <main className="flex-1 overflow-auto">
            <div className="p-4 lg:p-6">
              <div className="max-w-full lg:max-w-6xl xl:max-w-7xl 2xl:max-w-none mx-auto">
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}