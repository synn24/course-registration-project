'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ClipboardCheck, UserCheck, AlertTriangle, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { supabase } from '@/lib/supabase/client'
import { 
  getDepartmentPendingClearances, 
  getDepartmentClearanceHistory 
} from '@/lib/supabase/database'

export default function StaffDashboardPage() {
  const searchParams = useSearchParams()
  const { profile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [staffInfo, setStaffInfo] = useState({
    name: '',
    department: ''
  })
  
  // Stats data
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0
  })
  
  // Activity data
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  
  // Get department from profile or URL
  const departmentId = profile?.clearance_department_id || searchParams.get('dept') || ''

  
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!departmentId) return
      
      setLoading(true)
      
      try {
        // Fetch department info
        const { data: departmentData, error: departmentError } = await supabase
          .from('clearance_departments')
          .select('name, description, department, staff_id')
          .eq('id', departmentId)
          .single()
          
        if (departmentError) {
          console.error('Error fetching department:', departmentError)
        } else if (departmentData) {
          setStaffInfo({
            name: profile ? `${profile.first_name || ''} ${profile.middle_name || ''} ${profile.last_name || ''}`.replace(/\s+/g, ' ').trim() : 'Staff',
            department: getDepartmentName(departmentData.department)
          })
        }
        
        // Fetch pending clearances
        const pendingClearances = await getDepartmentPendingClearances(departmentId)
        
        // Fetch approved clearances
        const approvedClearances = await getDepartmentClearanceHistory(departmentId, 'approved')
        
        // Fetch rejected clearances
        const rejectedClearances = await getDepartmentClearanceHistory(departmentId, 'rejected')
        
        // Update stats
        setStats({
          pending: pendingClearances.length,
          approved: approvedClearances.length,
          rejected: rejectedClearances.length
        })
        
        // Fetch recent activity
        const { data: recentClearanceActivity, error: clearanceActivityError } = await supabase
          .from('clearance_submissions')
          .select(`
            id,
            status,
            feedback,
            created_at,
            updated_at,
            reviewed_at,
            student:student_id(id, first_name, middle_name, last_name, matric_number)
          `)
          .eq('department_id', departmentId)
          .order('updated_at', { ascending: false })
          .limit(10)
        
        if (clearanceActivityError) {
          console.error('Error fetching clearance activity:', clearanceActivityError)
        }
        
        // Format recent activity
        const formattedActivity = (recentClearanceActivity || []).map(item => {
          const isToday = new Date(item.updated_at).toDateString() === new Date().toDateString()
          const isYesterday = new Date(item.updated_at).toDateString() === new Date(Date.now() - 86400000).toDateString()
          
          // Format student name
          const studentFirstName = item.student?.first_name || ''
          const studentMiddleName = item.student?.middle_name || ''
          const studentLastName = item.student?.last_name || ''
          const studentName = `${studentFirstName} ${studentMiddleName} ${studentLastName}`.replace(/\s+/g, ' ').trim() || 'Unknown Student'
          
          return {
            id: item.id,
            student: studentName,
            action: item.status,
            time: new Date(item.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            date: isToday ? 'Today' : isYesterday ? 'Yesterday' : new Date(item.updated_at).toLocaleDateString(),
            comment: item.feedback || ''
          }
        })
        
        setRecentActivity(formattedActivity)
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchDashboardData()
  }, [profile, departmentId])

  // Helper function to get department display name
  function getDepartmentName(dept: string) {
    if (!dept) return 'Department Staff'
    
    const deptLower = dept.toLowerCase()
    if (deptLower.includes('library')) return 'Library Department'
    if (deptLower.includes('bursary')) return 'Bursary Department'
    if (deptLower.includes('security')) return 'Security Department'
    if (deptLower.includes('sport')) return 'Sport Department'
    if (deptLower.includes('student affairs')) return 'Student Affairs Department'
    if (deptLower.includes('ict')) return 'ICT Department'
    
    return `${dept} Department`
  }
  
  function getActionIcon(action: string) {
    switch (action) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }
  
  function getActionColor(action: string) {
    switch (action) {
      case 'approved':
        return 'bg-green-50 text-green-700'
      case 'rejected':
        return 'bg-red-50 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-gray-600">Loading dashboard data...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Welcome Back, {staffInfo.name}</h1>
        <p className="mt-1 text-sm text-gray-500">
          Department: <span className="font-medium">{staffInfo.department}</span>
        </p>
      </div>
      
      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <ClipboardCheck className="h-5 w-5 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.pending}</div>
            <p className="text-xs text-muted-foreground text-gray-500 mt-1">
              {stats.pending > 0 ? 
                `${stats.pending} student${stats.pending === 1 ? '' : 's'} awaiting review` : 
                'No pending requests'}
            </p>
            {stats.pending > 0 && (
              <Link href={`/staff/clearance?dept=${departmentId}`} className="inline-block mt-3">
                <Button size="sm" variant="outline" className="h-8 text-xs">
                  Review Requests
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Requests</CardTitle>
            <UserCheck className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.approved}</div>
            <p className="text-xs text-muted-foreground text-gray-500 mt-1">
              Total clearances approved
            </p>
            <Link href={`/staff/history?dept=${departmentId}&status=approved`} className="inline-block mt-3">
              <Button size="sm" variant="outline" className="h-8 text-xs">
                View Approved
              </Button>
            </Link>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected Requests</CardTitle>
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.rejected}</div>
            <p className="text-xs text-muted-foreground text-gray-500 mt-1">
              Submissions requiring corrections
            </p>
            <Link href={`/staff/history?dept=${departmentId}&status=rejected`} className="inline-block mt-3">
              <Button size="sm" variant="outline" className="h-8 text-xs">
                View Rejected
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
      
      {/* Recent activity */}
      <div className="mt-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h2>
        <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
          <ul className="divide-y divide-gray-200">
            {recentActivity.length > 0 ? (
              recentActivity.map(activity => (
                <li key={activity.id} className="px-6 py-4">
                  <div className="flex items-start gap-3">
                    {getActionIcon(activity.action)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        You {activity.action} <span className="font-semibold">{activity.student}</span>
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-xs text-gray-500">{activity.time} • {activity.date}</span>
                        {activity.comment && (
                          <Badge variant="outline" className={getActionColor(activity.action)}>
                            {activity.comment}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))
            ) : (
              <li className="px-6 py-4 text-sm text-gray-500">No recent activity</li>
            )}
          </ul>
          
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
            <Link
              href={`/staff/history?dept=${departmentId}`}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all activity
            </Link>
          </div>
        </div>
      </div>
      
      {/* Quick actions */}
      <div className="mt-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Link href={`/staff/clearance?dept=${departmentId}`}>
            <Button className="bg-indigo-600 hover:bg-indigo-700">
              Review Pending Requests
            </Button>
          </Link>
          <Link href={`/staff/history?dept=${departmentId}`}>
            <Button variant="outline">
              View History
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}