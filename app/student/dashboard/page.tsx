'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Edit, Lock, Calendar, User, CreditCard, FileText, UserCheck, Download, LogOut, BookOpen } from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import Image from 'next/image'
import { FutminnaLogo } from '@/components/ui/futminna-logo'
import { FedpoffaLogo } from '@/components/ui/fedpoffa-logo'
import { supabase } from '@/lib/supabase/client'

interface Department {
  id: string
  name: string
  faculty: string
  code: string
};

export default function StudentDashboard() {
  const { profile, loading } = useAuth()
  const [department, setDepartment] = useState<Department | null>(null)
  const [loadingDepartment, setLoadingDepartment] = useState(false)

  console.log("department", department)

    // Fetch department data
    useEffect(() => {
      const fetchDepartment = async () => {
        if (!profile?.department_id) return
        
        setLoadingDepartment(true)
        try {
          const { data, error } = await supabase
            .from('departments')
            .select('*')
            .eq('id', profile.department_id)
            .single()
          
          if (error) {
            console.error('Error fetching department:', error)
          } else if (data) {
            setDepartment(data)
          }
        } catch (err) {
          console.error('Failed to fetch department:', err)
        } finally {
          setLoadingDepartment(false)
        }
      }
      
      fetchDepartment()
    }, [profile?.department_id])
  
  // Current date
  const currentDate = new Date()
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  }).format(currentDate)

  // Get first name from first_name field
  const firstName = profile?.first_name || 'Student'

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-8">
          <h1 className="text-2xl lg:text-3xl font-semibold text-gray-900">
            Welcome Back {loading ? '...' : firstName}
          </h1>
          <div className="flex items-center text-gray-600">
            <Calendar className="h-5 w-5 mr-2" />
            <span className="text-sm lg:text-base">{formattedDate}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - Left Side */}
          <div className="lg:col-span-2 space-y-6">
            {/* Program Information */}
            <Card className="shadow-sm">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Program Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Matriculation Number:</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loading ? '...' : profile?.matric_number || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Course of Study</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loadingDepartment  ? '...' : department?.name || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Current Level</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loading ? '...' : profile?.level ? `${profile.level}L` : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Current Session</label>
                      <p className="text-base font-medium text-gray-900 mt-1">2024 / 2025 Session</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Biodata Section */}
            <Card className="shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Biodata</h2>
                  <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">First Name</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loading ? '...' : profile?.first_name || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Last Name</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loading ? '...' : profile?.last_name || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Middle Name</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loading ? '...' : profile?.middle_name || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Marital Status</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loading ? '...' : profile?.marital_status || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Sex</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loading ? '...' : profile?.gender || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Nationality</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loading ? '...' : profile?.nationality || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">State</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loading ? '...' : profile?.state_of_origin || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">LGA</label>
                      <p className="text-base font-medium text-gray-900 mt-1">
                        {loading ? '...' : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Settings Section */}
            <Card className="shadow-sm">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Settings</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    className="flex items-center justify-center gap-2 p-4 h-auto"
                  >
                    <User className="h-5 w-5" />
                    <span>Edit Profile Info</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex items-center justify-center gap-2 p-4 h-auto"
                  >
                    <Lock className="h-5 w-5" />
                    <span>Change Password</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Right Side */}
          <div className="space-y-6">
            {/* Profile Image Card */}
            <Card className="shadow-sm">
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="relative w-32 h-32 mx-auto mb-4">
                    {profile?.avatar_url ? (
                      <Image
                        src={profile.avatar_url}
                        alt="Profile"
                        fill
                        className="rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-red-500 rounded-lg flex items-center justify-center">
                        <User className="h-16 w-16 text-white" />
                      </div>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {loading 
                      ? '...' 
                      : `${profile?.first_name || ''} ${profile?.middle_name || ''} ${profile?.last_name || ''}`.trim() || 'N/A'
                    }
                  </h3>
                  <p className="text-sm text-gray-600">Student</p>
                </div>
              </CardContent>
            </Card>

            {/* 
              Instead of a generic dashboard card, let's provide a modern, welcoming, and actionable "Quick Actions" panel.
              This helps students orient themselves and take next steps, with a touch of delight.
            */}
            <Card className="shadow-sm">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="flex flex-col gap-3">
                  <Button 
                    variant="secondary" 
                    className="flex items-center gap-2 justify-start"
                  >
                    <BookOpen className="h-5 w-5" />
                    <span>Register for Courses</span>
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="flex items-center gap-2 justify-start"
                  >
                    <FileText className="h-5 w-5" />
                    <span>View Results</span>
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="flex items-center gap-2 justify-start"
                  >
                    <CreditCard className="h-5 w-5" />
                    <span>Pay School Fees</span>
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="flex items-center gap-2 justify-start"
                  >
                    <Download className="h-5 w-5" />
                    <span>Download Documents</span>
                  </Button>
                </div>
                <div className="mt-6 text-xs text-gray-500 text-center">
                  Need help? <a href="#" className="text-blue-600 underline">Contact Support</a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}