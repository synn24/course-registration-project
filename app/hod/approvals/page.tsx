'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { 
  Search, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  Loader2, 
  BookOpen,
  FileText
} from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'
import { getHodPendingCourseRegistrations, updateCourseRegistrationStatus } from '@/lib/supabase/database'

export default function HodApprovalsPage() {
  const router = useRouter()
  const { profile } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [registrations, setRegistrations] = useState<any[]>([])
  const [filteredRegistrations, setFilteredRegistrations] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null)
  const [viewModalOpen, setViewModalOpen] = useState(false)
  const [approvalModalOpen, setApprovalModalOpen] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [processingAction, setProcessingAction] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState<'approved' | 'rejected'>('approved')
  const [groupedRegistrations, setGroupedRegistrations] = useState<Record<string, any[]>>({})

  useEffect(() => {
    const fetchCourseRegistrations = async () => {
      if (!profile?.department_id) return
      
      setLoading(true)
      try {
        const pendingRegistrations = await getHodPendingCourseRegistrations(profile.department_id)
        
        // Format the data
        const formattedRegistrations = pendingRegistrations.map(registration => {
          // Format student name
          const studentFirstName = registration.students?.first_name || ''
          const studentMiddleName = registration.students?.middle_name || ''
          const studentLastName = registration.students?.last_name || ''
          const studentName = `${studentFirstName} ${studentMiddleName} ${studentLastName}`.replace(/\s+/g, ' ').trim() || 'Unknown Student'
          
          return {
            id: registration.id,
            studentName: studentName,
            matricNumber: registration.students?.matric_number || 'N/A',
            courseCode: registration.courses?.course_code || 'N/A',
            courseTitle: registration.courses?.course_title || 'N/A',
            units: registration.courses?.credit_units || 0,
            level: registration.level || 'N/A',
            semester: registration.semester === 1 ? 'First' : 'Second',
            session: registration.session,
            status: registration.status,
            studentId: registration.student_id,
            courseId: registration.course_id,
            rawData: registration
          }
        })
        
        // Group registrations by student, session, and level
        const grouped: Record<string, any[]> = {}
        formattedRegistrations.forEach(reg => {
          const key = `${reg.studentId}-${reg.session}-${reg.level}`
          if (!grouped[key]) {
            grouped[key] = []
          }
          grouped[key].push(reg)
        })
        
        setGroupedRegistrations(grouped)
        setRegistrations(formattedRegistrations)
        setFilteredRegistrations(formattedRegistrations)
      } catch (error) {
        console.error('Error fetching course registrations:', error)
        toast({
          title: "Error",
          description: "Failed to load course registrations. Please try again.",
          variant: "destructive"
        })
      } finally {
        setLoading(false)
      }
    }
    
    fetchCourseRegistrations()
  }, [profile, toast])
  
  // Filter registrations when search query changes
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredRegistrations(registrations)
      return
    }
    
    const query = searchQuery.toLowerCase()
    const filtered = registrations.filter(registration => 
      registration.studentName.toLowerCase().includes(query) ||
      registration.matricNumber.toLowerCase().includes(query) ||
      registration.courseCode.toLowerCase().includes(query) ||
      registration.courseTitle.toLowerCase().includes(query)
    )
    
    setFilteredRegistrations(filtered)
  }, [searchQuery, registrations])
  
  const handleViewRegistration = (registration: any) => {
    // Find all registrations for this student in this session
    const key = `${registration.studentId}-${registration.session}-${registration.level}`
    const studentRegistrations = groupedRegistrations[key] || []
    
    setSelectedRegistration({
      ...registration,
      allCourses: studentRegistrations
    })
    setViewModalOpen(true)
  }
  
  const handleApproveClick = (registration: any) => {
    // Find all registrations for this student in this session
    const key = `${registration.studentId}-${registration.session}-${registration.level}`
    const studentRegistrations = groupedRegistrations[key] || []
    
    setSelectedRegistration({
      ...registration,
      allCourses: studentRegistrations
    })
    setSelectedStatus('approved')
    setFeedback('')
    setApprovalModalOpen(true)
  }
  
  const handleRejectClick = (registration: any) => {
    // Find all registrations for this student in this session
    const key = `${registration.studentId}-${registration.session}-${registration.level}`
    const studentRegistrations = groupedRegistrations[key] || []
    
    setSelectedRegistration({
      ...registration,
      allCourses: studentRegistrations
    })
    setSelectedStatus('rejected')
    setFeedback('')
    setApprovalModalOpen(true)
  }
  
  const handleStatusUpdate = async () => {
    if (!selectedRegistration || !profile?.id) return
    
    setProcessingAction(true)
    
    try {
      // Get all registration IDs for this student's session and level
      const registrationIds = selectedRegistration.allCourses.map((course: any) => course.id)
      
      // Update all registrations at once using the new function
      const { data, error } = await updateCourseRegistrationStatus(
        registrationIds,
        selectedStatus,
        feedback || null,
        profile.id
      )
      
      if (error) {
        throw error
      }
      
      // Update local state by removing the approved/rejected registrations
      const updatedRegistrations = registrations.filter(
        reg => !registrationIds.includes(reg.id)
      )
      
      setRegistrations(updatedRegistrations)
      setFilteredRegistrations(updatedRegistrations)
      
      // Update grouped registrations
      const key = `${selectedRegistration.studentId}-${selectedRegistration.session}-${selectedRegistration.level}`
      const updatedGrouped = { ...groupedRegistrations }
      delete updatedGrouped[key]
      setGroupedRegistrations(updatedGrouped)
      
      toast({
        title: selectedStatus === 'approved' ? "Courses Approved" : "Courses Rejected",
        description: `You have ${selectedStatus} the course registration for ${selectedRegistration.studentName} (Level ${selectedRegistration.level}).`,
        variant: "default"
      })
      
      setApprovalModalOpen(false)
    } catch (error) {
      console.error('Error updating course registration status:', error)
      toast({
        title: "Action Failed",
        description: "Failed to update course registration status. Please try again.",
        variant: "destructive"
      })
    } finally {
      setProcessingAction(false)
    }
  }
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
      default:
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
    }
  }
  
  const getSemesterBadge = (semester: string) => {
    return semester === 'First' 
      ? <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">First Semester</Badge>
      : <Badge variant="outline" className="bg-purple-50 text-purple-800 border-purple-200">Second Semester</Badge>
  }
  
  // Group registrations by student
  const getUniqueStudentRegistrations = () => {
    const uniqueStudents: Record<string, any> = {}
    
    Object.keys(groupedRegistrations).forEach(key => {
      const firstReg = groupedRegistrations[key][0]
      uniqueStudents[key] = {
        id: key,
        studentId: firstReg.studentId,
        studentName: firstReg.studentName,
        matricNumber: firstReg.matricNumber,
        session: firstReg.session,
        level: firstReg.level,
        courseCount: groupedRegistrations[key].length,
        totalUnits: groupedRegistrations[key].reduce((sum, reg) => sum + reg.units, 0),
        firstSemesterCourses: groupedRegistrations[key].filter(reg => reg.semester === 'First').length,
        secondSemesterCourses: groupedRegistrations[key].filter(reg => reg.semester === 'Second').length,
        sampleRegistration: firstReg
      }
    })
    
    return Object.values(uniqueStudents)
  }
  
  const uniqueStudentRegistrations = getUniqueStudentRegistrations()
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-gray-600">Loading course registrations...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Course Registrations</h1>
          <p className="mt-1 text-sm text-gray-500">
            Review and approve student course registrations
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="search"
              placeholder="Search by name or course..."
              className="pl-9 w-full sm:w-[250px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>
      
      {/* Registrations table */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        {uniqueStudentRegistrations.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px]">Student</TableHead>
                <TableHead>Matric Number</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Courses</TableHead>
                <TableHead>Total Units</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {uniqueStudentRegistrations.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.studentName}</TableCell>
                  <TableCell>{student.matricNumber}</TableCell>
                  <TableCell>{student.level}</TableCell>
                  <TableCell>{student.session}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="text-sm">{student.courseCount} courses</span>
                      <div className="flex gap-1">
                        {student.firstSemesterCourses > 0 && (
                          <Badge variant="outline" className="text-xs bg-blue-50 border-blue-200">
                            {student.firstSemesterCourses} First
                          </Badge>
                        )}
                        {student.secondSemesterCourses > 0 && (
                          <Badge variant="outline" className="text-xs bg-purple-50 border-purple-200">
                            {student.secondSemesterCourses} Second
                          </Badge>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{student.totalUnits} units</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewRegistration(student.sampleRegistration)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button 
                        variant="default" 
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleApproveClick(student.sampleRegistration)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => handleRejectClick(student.sampleRegistration)}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="py-12 px-4 text-center">
            <Clock className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">No pending registrations</h3>
            <p className="mt-1 text-sm text-gray-500">
              There are no pending course registrations to review at this time.
            </p>
          </div>
        )}
      </div>
      
      {/* View Registration Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>Course Registration Details</DialogTitle>
            <DialogDescription>
              Reviewing registration from {selectedRegistration?.studentName || 'Student'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="text-base font-medium text-gray-900 mb-4">Student Information</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Name</p>
                    <p className="text-base">{selectedRegistration?.studentName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Matric Number</p>
                    <p className="text-base">{selectedRegistration?.matricNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Session</p>
                    <p className="text-base">{selectedRegistration?.session}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Level</p>
                    <p className="text-base">{selectedRegistration?.level}</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-base font-medium text-gray-900 mb-4">Registration Summary</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Courses</p>
                    <p className="text-base">{selectedRegistration?.allCourses?.length || 0} courses</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Credit Units</p>
                    <p className="text-base">
                      {selectedRegistration?.allCourses?.reduce((sum: number, course: any) => sum + course.units, 0) || 0} units
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Semesters</p>
                    <div className="flex gap-2 mt-1">
                      {selectedRegistration?.allCourses?.some((c: any) => c.semester === 'First') && (
                        <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                          First Semester
                        </Badge>
                      )}
                      {selectedRegistration?.allCourses?.some((c: any) => c.semester === 'Second') && (
                        <Badge variant="outline" className="bg-purple-50 text-purple-800 border-purple-200">
                          Second Semester
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-base font-medium text-gray-900 mb-4">Registered Courses</h3>
              
              {/* First Semester Courses */}
              {selectedRegistration?.allCourses?.some((c: any) => c.semester === 'First') && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">First Semester</h4>
                  <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Code</TableHead>
                          <TableHead>Title</TableHead>
                          <TableHead>Units</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedRegistration?.allCourses
                          ?.filter((c: any) => c.semester === 'First')
                          .map((course: any) => (
                            <TableRow key={course.id}>
                              <TableCell className="font-medium">{course.courseCode}</TableCell>
                              <TableCell>{course.courseTitle}</TableCell>
                              <TableCell>{course.units}</TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
              
              {/* Second Semester Courses */}
              {selectedRegistration?.allCourses?.some((c: any) => c.semester === 'Second') && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Second Semester</h4>
                  <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Code</TableHead>
                          <TableHead>Title</TableHead>
                          <TableHead>Units</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedRegistration?.allCourses
                          ?.filter((c: any) => c.semester === 'Second')
                          .map((course: any) => (
                            <TableRow key={course.id}>
                              <TableCell className="font-medium">{course.courseCode}</TableCell>
                              <TableCell>{course.courseTitle}</TableCell>
                              <TableCell>{course.units}</TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <DialogFooter className="flex-shrink-0 border-t border-gray-200 pt-4 mt-4">
            <div className="flex justify-between w-full">
              <Button variant="outline" onClick={() => setViewModalOpen(false)}>
                Close
              </Button>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => {
                    setViewModalOpen(false)
                    handleRejectClick(selectedRegistration)
                  }}
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Reject
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    setViewModalOpen(false)
                    handleApproveClick(selectedRegistration)
                  }}
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Approve
                </Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Approval/Rejection Modal */}
      <Dialog open={approvalModalOpen} onOpenChange={setApprovalModalOpen}>
        <DialogContent className="max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>
              {selectedStatus === 'approved' ? 'Approve Course Registration' : 'Reject Course Registration'}
            </DialogTitle>
            <DialogDescription>
              {selectedStatus === 'approved' 
                ? 'Confirm approval of this course registration.' 
                : 'Please provide a reason for rejection.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto py-4">
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700">Student</p>
              <p className="text-base">{selectedRegistration?.studentName}</p>
            </div>
            
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700">Matric Number</p>
              <p className="text-base">{selectedRegistration?.matricNumber}</p>
            </div>
            
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700">Registration</p>
              <p className="text-base">
                {selectedRegistration?.allCourses?.length || 0} courses ({selectedRegistration?.allCourses?.reduce((sum: number, course: any) => sum + course.units, 0) || 0} units)
              </p>
            </div>
            
            <div>
              <label htmlFor="feedback" className="block text-sm font-medium text-gray-700 mb-1">
                {selectedStatus === 'approved' ? 'Comments (Optional)' : 'Reason for Rejection'}
              </label>
              <Textarea
                id="feedback"
                placeholder={selectedStatus === 'approved' 
                  ? "Add any comments about this registration..." 
                  : "Please explain why this registration is being rejected..."}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="min-h-[100px]"
                required={selectedStatus === 'rejected'}
              />
            </div>
          </div>
          
          <DialogFooter className="flex-shrink-0 border-t border-gray-200 pt-4 mt-4">
            <Button variant="outline" onClick={() => setApprovalModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              className={selectedStatus === 'approved' ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}
              onClick={handleStatusUpdate}
              disabled={processingAction || (selectedStatus === 'rejected' && !feedback.trim())}
            >
              {processingAction && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {selectedStatus === 'approved' ? 'Approve Registration' : 'Reject Registration'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}