'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  ClipboardCheck, 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  XCircle, 
  BookOpen,
  Users,
  Loader2,
  RefreshCw
} from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { supabase } from '@/lib/supabase/client'
import { 
  getHodPendingCourseRegistrations,
  getApprovedCourseRegistrationsByDepartment,
  getRejectedCourseRegistrationsByDepartment
} from '@/lib/supabase/database'

interface CourseStatsByLevel {
  [level: number]: {
    pending: number
    approved: number
    rejected: number
  }
}

export default function HodDashboardPage() {
  const { profile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [staffInfo, setStaffInfo] = useState({
    name: '',
    department: ''
  })
  
  // Stats data
  const [stats, setStats] = useState({
    clearance: {
      pending: 0,
      approved: 0,
      rejected: 0
    },
    courses: {
      pending: 0,
      approved: 0,
      rejected: 0
    },
    coursesByLevel: {} as CourseStatsByLevel
  })
  
  // Activity data
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  const [studentStats, setStudentStats] = useState({
    activeStudents: 0,
    activeCourses: 0,
    graduatingStudents: 0
  })
  
  // Add debugging
  console.log('HOD Dashboard render - profile:', profile, 'loading:', loading)
  
  useEffect(() => {
    console.log('HOD Dashboard useEffect triggered with profile:', profile)
    
    if (!profile || !profile.department_id) {
      console.log('Profile or department_id missing:', { profile: !!profile, department_id: profile?.department_id })
      setLoading(false)
      return
    }
    
    const fetchDashboardData = async () => {
      try {
        console.log('Starting to fetch dashboard data for department:', profile.department_id)
        setLoading(true)
        setError(null)
        
        // Fetch department info
        console.log('Fetching department info...')
        const { data: departmentData, error: departmentError } = await supabase
          .from('departments')
          .select('name, faculty, code')
          .eq('id', profile.department_id)
          .single()
          
        if (departmentError) {
          throw new Error(`Department fetch error: ${departmentError.message}`)
        }
        
        console.log('Department data fetched:', departmentData)
        setStaffInfo({
          name: `${profile.first_name || ''} ${profile.middle_name || ''} ${profile.last_name || ''}`.replace(/\s+/g, ' ').trim(),
          department: `${departmentData.name} Department`
        })
        
        // Fetch pending course registrations
        console.log('Fetching pending course registrations...')
        const pendingCourses = await getHodPendingCourseRegistrations(profile.department_id)
        console.log('Pending courses fetched:', pendingCourses.length)
        
        // If no pending courses, try to fetch any course registrations to see if the function works
        if (pendingCourses.length === 0) {
          console.log('No pending courses found, testing basic query...')
          const { data: testData, error: testError } = await supabase
            .from('course_registrations')
            .select('*')
            .limit(5)
          
          if (testError) {
            console.error('Error testing basic course_registrations query:', testError)
          } else {
            console.log('Basic query test result:', testData?.length || 0, 'total registrations in system')
          }
        }
        
        // Fetch approved course registrations
        console.log('Fetching approved course registrations...')
        const { data: approvedCourses, error: approvedCoursesError } = await getApprovedCourseRegistrationsByDepartment(profile.department_id)
        
        if (approvedCoursesError) {
          console.error('Error fetching approved courses:', approvedCoursesError)
        } else {
          console.log('Approved courses fetched:', approvedCourses?.length || 0)
        }
        
        // Fetch rejected course registrations
        console.log('Fetching rejected course registrations...')
        const { data: rejectedCourses, error: rejectedCoursesError } = await getRejectedCourseRegistrationsByDepartment(profile.department_id)
        
        if (rejectedCoursesError) {
          console.error('Error fetching rejected courses:', rejectedCoursesError)
        } else {
          console.log('Rejected courses fetched:', rejectedCourses?.length || 0)
        }
        
        // Group course registrations by level
        console.log('Processing course statistics by level...')
        const courseStatsByLevel: CourseStatsByLevel = {}
        
        // Process pending courses by level
        pendingCourses.forEach(course => {
          const level = course.level || 400
          if (!courseStatsByLevel[level]) {
            courseStatsByLevel[level] = { pending: 0, approved: 0, rejected: 0 }
          }
          courseStatsByLevel[level].pending++
        })
        
        // Process approved courses by level
        approvedCourses?.forEach(course => {
          const level = course.level || 400
          if (!courseStatsByLevel[level]) {
            courseStatsByLevel[level] = { pending: 0, approved: 0, rejected: 0 }
          }
          courseStatsByLevel[level].approved++
        })
        
        // Process rejected courses by level
        rejectedCourses?.forEach(course => {
          const level = course.level || 400
          if (!courseStatsByLevel[level]) {
            courseStatsByLevel[level] = { pending: 0, approved: 0, rejected: 0 }
          }
          courseStatsByLevel[level].rejected++
        })
        
        console.log('Course stats by level:', courseStatsByLevel)
        
        // Update stats with real data
        setStats({
          clearance: {
            pending: 0, // HODs don't handle clearances
            approved: 0,
            rejected: 0
          },
          courses: {
            pending: pendingCourses.length,
            approved: approvedCourses?.length || 0,
            rejected: rejectedCourses?.length || 0
          },
          coursesByLevel: courseStatsByLevel
        })
        
        // Fetch student statistics
        console.log('Fetching student statistics...')
        const { data: studentsData, error: studentsError } = await supabase
          .from('profiles')
          .select('count')
          .eq('role', 'student')
          .eq('department_id', profile.department_id)
          .single()
        
        if (studentsError) {
          console.error('Error fetching students count:', studentsError)
        }
        
        const { data: coursesData, error: coursesError } = await supabase
          .from('courses')
          .select('count')
          .eq('department_id', profile.department_id)
          .eq('is_active', true)
          .single()
        
        if (coursesError) {
          console.error('Error fetching courses count:', coursesError)
        }
        
        const { data: graduatingData, error: graduatingError } = await supabase
          .from('profiles')
          .select('count')
          .eq('role', 'student')
          .eq('department_id', profile.department_id)
          .eq('level', 400) // Assuming 400 level students are graduating
          .single()
        
        if (graduatingError) {
          console.error('Error fetching graduating students count:', graduatingError)
        }
        
        setStudentStats({
          activeStudents: studentsData?.count || 0,
          activeCourses: coursesData?.count || 0,
          graduatingStudents: graduatingData?.count || 0
        })
        
        // Set empty recent activity since we're not handling clearances
        setRecentActivity([])
        
        console.log('Dashboard data fetch completed successfully')
        
      } catch (err) {
        console.error('Error in dashboard data fetch:', err)
        setError(err instanceof Error ? err.message : 'Unknown error occurred')
      } finally {
        console.log('Setting loading to false')
        setLoading(false)
      }
    }
    
    fetchDashboardData()
  }, [profile])
  
  // Handle conditional rendering in the return statement, not with early returns
  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-gray-600">Loading profile data...</p>
      </div>
    )
  }
  
  if (!profile.department_id) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <AlertTriangle className="h-8 w-8 text-red-600 mb-4" />
        <p className="text-gray-600">No department assigned to your profile.</p>
        <p className="text-sm text-gray-500">Please contact the administrator.</p>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <AlertTriangle className="h-8 w-8 text-red-600 mb-4" />
        <p className="text-gray-600">Error loading dashboard</p>
        <p className="text-sm text-gray-500">{error}</p>
        <Button 
          onClick={() => window.location.reload()} 
          className="mt-4"
          variant="outline"
        >
          Retry
        </Button>
      </div>
    )
  }
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-gray-600">Loading dashboard data...</p>
      </div>
    )
  }

  function getActionIcon(action: string) {
    switch (action) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />
    }
  }
  
  function getActionColor(action: string) {
    switch (action) {
      case 'approved':
        return 'bg-green-50 text-green-700'
      case 'rejected':
        return 'bg-red-50 text-red-700'
      default:
        return 'bg-yellow-50 text-yellow-700'
    }
  }
  
  function getTypeIcon(type: string) {
    return type === 'course' ? 
      <BookOpen className="h-4 w-4 text-indigo-400" /> : 
      <ClipboardCheck className="h-4 w-4 text-blue-400" />
  }
  
  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Welcome Back, {staffInfo.name}</h1>
        <p className="mt-1 text-sm text-gray-500">
          Head of {staffInfo.department}
        </p>
      </div>
      
      {/* Course Registration Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Registrations</CardTitle>
            <Clock className="h-5 w-5 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.courses.pending}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting approval
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Registrations</CardTitle>
            <CheckCircle className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.courses.approved}</div>
            <p className="text-xs text-muted-foreground">
              Successfully approved
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected Registrations</CardTitle>
            <XCircle className="h-5 w-5 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.courses.rejected}</div>
            <p className="text-xs text-muted-foreground">
              Rejected submissions
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Student Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Students</CardTitle>
            <Users className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentStats.activeStudents}</div>
            <p className="text-xs text-muted-foreground">
              Enrolled students
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
            <BookOpen className="h-5 w-5 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentStats.activeCourses}</div>
            <p className="text-xs text-muted-foreground">
              Available courses
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Graduating Students</CardTitle>
            <ClipboardCheck className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentStats.graduatingStudents}</div>
            <p className="text-xs text-muted-foreground">
              400 Level students
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Course statistics by level */}
      {stats.coursesByLevel && Object.keys(stats.coursesByLevel).length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Course Registrations by Level</CardTitle>
            <CardDescription>
              Breakdown of course registration statistics for each academic level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(stats.coursesByLevel)
                .sort(([a], [b]) => parseInt(a) - parseInt(b))
                .map(([level, levelStats]) => (
                  <div key={level} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-indigo-700">{level}L</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Level {level}</p>
                        <p className="text-sm text-gray-500">
                          {levelStats.pending + levelStats.approved + levelStats.rejected} total registrations
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="text-center">
                        <p className="text-sm font-medium text-yellow-600">{levelStats.pending}</p>
                        <p className="text-xs text-gray-500">Pending</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium text-green-600">{levelStats.approved}</p>
                        <p className="text-xs text-gray-500">Approved</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium text-red-600">{levelStats.rejected}</p>
                        <p className="text-xs text-gray-500">Rejected</p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Course Registrations</CardTitle>
            <CardDescription>
              No course registrations found yet
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Course Registrations</h3>
              <p className="text-gray-500 mb-4">
                There are no course registrations to review at this time. Students will appear here once they submit their course registrations for approval.
              </p>
              <div className="text-sm text-gray-400">
                <p>• Students need to register courses first</p>
                <p>• Course registrations will appear as "Pending"</p>
                <p>• You can then approve or reject them</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common tasks for managing course registrations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button 
              onClick={() => window.location.href = '/hod/approvals'} 
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Review Pending Registrations
            </Button>
            <Button 
              onClick={() => window.location.href = '/hod/dashboard'} 
              variant="outline"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Debug info - only show in development */}
      {process.env.NODE_ENV === 'development' && (
        <Card>
          <CardHeader>
            <CardTitle>Debug Information</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto">
              {JSON.stringify({ 
                profile: { 
                  id: profile.id, 
                  name: `${profile.first_name} ${profile.last_name}`,
                  department_id: profile.department_id,
                  role: profile.role
                }, 
                staffInfo, 
                stats, 
                studentStats,
                loading, 
                error 
              }, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  )
}