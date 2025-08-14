'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Edit, Download, BookOpen, CheckCircle, Clock, Loader2, AlertCircle } from 'lucide-react'
import CourseRegistrationModal from '@/features/student/components/CourseRegistrationModal'
import { useAuth } from '@/lib/hooks/useAuth'
import { getCoursesByDepartmentLevelSession } from '@/lib/supabase/database'
import { supabase } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import { useRouter } from 'next/navigation'

interface Course {
  id: string
  code: string
  title: string
  units: number
  type: 'C' | 'E'
}

interface TableCourse {
  sn: number
  courseId: string
  courseCode: string
  courseTitle: string
  units: number
  type: string
}

type RegistrationStatus = 'pending' | 'approved' | 'rejected'

export default function CoursesPage() {
  const { profile } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'register' | 'edit'>('register')
  const [editingSemester, setEditingSemester] = useState<'first' | 'second'>('first')
  const [firstSemesterCourses, setFirstSemesterCourses] = useState<TableCourse[]>([])
  const [secondSemesterCourses, setSecondSemesterCourses] = useState<TableCourse[]>([])
  const [currentSession, setCurrentSession] = useState('2024/2025')
  const [registrationData, setRegistrationData] = useState({
    status: 'pending' as RegistrationStatus,
    totalCourses: 0,
    totalUnits: 0,
    registrationDate: new Date().toISOString()
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Fetch registered courses from database
  useEffect(() => {
    const fetchRegisteredCourses = async () => {
      if (!profile?.id) {
        setLoading(false)
        return
      }
      
      setLoading(true)
      try {
        // Fetch first semester courses
        const { data: firstSemesterData, error: firstSemesterError } = await supabase
          .from('course_registrations')
          .select(`
            *,
            course:course_id(*)
          `)
          .eq('student_id', profile.id)
          .eq('session', currentSession)
          .eq('semester', 1);
        
        // Fetch second semester courses
        const { data: secondSemesterData, error: secondSemesterError } = await supabase
          .from('course_registrations')
          .select(`
            *,
            course:course_id(*)
          `)
          .eq('student_id', profile.id)
          .eq('session', currentSession)
          .eq('semester', 2);
        
        if (firstSemesterError || secondSemesterError) {
          console.error('Error fetching registered courses:', firstSemesterError || secondSemesterError)
          setError('Failed to load your registered courses. Please try again.')
          return
        }
        
        console.log('Fetched courses by semester:', {
          first: firstSemesterData.length,
          second: secondSemesterData.length
        })
        
        // Format first semester courses
        const firstSemester = firstSemesterData.map((registration, index) => ({
          sn: index + 1,
          courseId: registration.course_id, // Add the actual course ID
          courseCode: registration.course.course_code,
          courseTitle: registration.course.course_title,
          units: registration.course.credit_units,
          type: registration.course.course_type
        }))
        
        // Format second semester courses
        const secondSemester = secondSemesterData.map((registration, index) => ({
          sn: index + 1,
          courseId: registration.course_id, // Add the actual course ID
          courseCode: registration.course.course_code,
          courseTitle: registration.course.course_title,
          units: registration.course.credit_units,
          type: registration.course.course_type
        }))
        
        // Update state with semester-specific courses
        setFirstSemesterCourses(firstSemester)
        setSecondSemesterCourses(secondSemester)
        
        // Update registration data
        const totalCourses = firstSemester.length + secondSemester.length
        const totalUnits = 
          firstSemester.reduce((sum, c) => sum + c.units, 0) + 
          secondSemester.reduce((sum, c) => sum + c.units, 0)
        
        // Determine registration status
        let registrationStatus: RegistrationStatus = 'pending';
        const allRegistrations = [...firstSemesterData, ...secondSemesterData];
        
        if (allRegistrations.length > 0) {
          if (allRegistrations.some(reg => reg.status === 'approved')) {
            registrationStatus = 'approved';
          } else if (allRegistrations.some(reg => reg.status === 'rejected')) {
            registrationStatus = 'rejected';
          }
        }
        
        setRegistrationData({
          status: registrationStatus,
          totalCourses,
          totalUnits,
          registrationDate: new Date().toISOString()
        })
        
        if (totalCourses === 0) {
          // If no registered courses, fetch available courses
          await fetchAvailableCourses()
        }
      } catch (err) {
        console.error('Failed to fetch registered courses:', err)
        setError('An unexpected error occurred. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    
    fetchRegisteredCourses()
  }, [profile?.id, currentSession])
  
  // Fetch available courses for registration
  const fetchAvailableCourses = async () => {
    if (!profile?.department_id) {
      return
    }
    
    try {
      const { data, error } = await getCoursesByDepartmentLevelSession(
        profile.department_id,
        profile.level || 400,
        currentSession
      )
      
      if (error) {
        console.error('Error fetching available courses:', error)
        return
      }
      
      if (data) {
        console.log('Available courses fetched successfully')
      }
    } catch (err) {
      console.error('Failed to fetch available courses:', err)
    }
  }

  const getAvailableCoursesForModal = (semester: string): Course[] => {
    const semesterNumber = semester === 'first' ? 1 : 2
    
    // Convert the courses from the database format to the modal format
    const dbCourses = semesterNumber === 1 ? firstSemesterCourses : secondSemesterCourses
    
    return dbCourses.map(course => ({
      id: course.sn.toString(), // Use sn as id for now
      code: course.courseCode,
      title: course.courseTitle,
      units: course.units,
      type: course.type as 'C' | 'E'
    }))
  }

  const handleOpenModal = (mode: 'register' | 'edit', semester?: 'first' | 'second') => {
    setModalMode(mode)
    if (semester) {
      setEditingSemester(semester)
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
  }

  const handleSaveCourses = async (courses: Course[], session: string, semester: string) => {
    if (!profile?.id) {
      toast({
        title: "Error",
        description: "You must be logged in to register courses.",
        variant: "destructive"
      })
      return
    }
    
    setSaving(true)
    try {
      // Convert semester string to number
      const semesterNumber = semester === 'first' ? 1 : 2
      
      console.log(`Registering ${courses.length} courses for ${semester} semester (${semesterNumber})`)
      
      // First, delete any existing registrations for this semester
      const { error: deleteError } = await supabase
        .from('course_registrations')
        .delete()
        .eq('student_id', profile.id)
        .eq('session', session)
        .eq('semester', semesterNumber);
      
      if (deleteError) {
        console.error('Error deleting existing registrations:', deleteError)
        toast({
          title: "Registration Failed",
          description: "Failed to update your course registrations. Please try again.",
          variant: "destructive"
        })
        return
      }
      
      // Prepare course registrations with level field
      const registrations = courses.map(course => ({
        student_id: profile.id,
        course_id: course.id,
        session: session,
        level: profile.level || 400, // Use student's level from profile
        semester: semesterNumber,
        status: 'pending'
      }))
      
      // Save to database
      const { data, error } = await supabase
        .from('course_registrations')
        .insert(registrations)
        .select();
      
      if (error) {
        console.error('Error saving course registrations:', error)
        toast({
          title: "Registration Failed",
          description: "Failed to save your course registrations. Please try again.",
          variant: "destructive"
        })
        return
      }
      
      // Fetch the updated courses for this semester
      const { data: updatedCourses, error: fetchError } = await supabase
        .from('course_registrations')
        .select(`
          *,
          course:course_id(*)
        `)
        .eq('student_id', profile.id)
        .eq('session', session)
        .eq('semester', semesterNumber);
      
      if (fetchError) {
        console.error('Error fetching updated courses:', fetchError)
      } else if (updatedCourses) {
        console.log(`Fetched ${updatedCourses.length} updated courses for semester ${semesterNumber}`)
        
        // Format the courses
        const formattedCourses = updatedCourses.map((registration, index) => ({
          sn: index + 1,
          courseCode: registration.course.course_code,
          courseTitle: registration.course.course_title,
          units: registration.course.credit_units,
          type: registration.course.course_type
        }))
        
        // Update the correct semester state
        if (semesterNumber === 1) {
          setFirstSemesterCourses(formattedCourses)
          console.log(`Updated first semester courses: ${formattedCourses.length}`)
        } else {
          setSecondSemesterCourses(formattedCourses)
          console.log(`Updated second semester courses: ${formattedCourses.length}`)
        }
        
        // Update registration data
        const totalCourses = 
          (semesterNumber === 1 ? formattedCourses.length : firstSemesterCourses.length) + 
          (semesterNumber === 2 ? formattedCourses.length : secondSemesterCourses.length)
        
        const totalUnits = 
          (semesterNumber === 1 
            ? formattedCourses.reduce((sum, c) => sum + c.units, 0) 
            : firstSemesterCourses.reduce((sum, c) => sum + c.units, 0)) + 
          (semesterNumber === 2 
            ? formattedCourses.reduce((sum, c) => sum + c.units, 0) 
            : secondSemesterCourses.reduce((sum, c) => sum + c.units, 0))
        
        setRegistrationData(prev => ({
          ...prev,
          totalCourses,
          totalUnits
        }))
      }
      
      toast({
        title: "Registration Successful",
        description: `Your ${semester} semester courses have been submitted for HOD review.`,
        variant: "default"
      })
    } catch (err) {
      console.error('Failed to save course registrations:', err)
      toast({
        title: "Registration Failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      })
    } finally {
      setSaving(false)
    }
  }

  const getStatusBadge = () => {
    switch (registrationData.status) {
      case 'approved':
        return (
          <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-md text-xs">
            <CheckCircle className="h-3.5 w-3.5" />
            <span>Approved</span>
          </div>
        )
      case 'rejected':
        return (
          <div className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded-md text-xs">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Rejected</span>
          </div>
        )
      default:
        return (
          <div className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded-md text-xs">
            <Clock className="h-3.5 w-3.5" />
            <span>Pending</span>
          </div>
        )
    }
  }

  const getExistingCourses = (): Course[] => {
    const courses = editingSemester === 'first' ? firstSemesterCourses : secondSemesterCourses
    
    return courses.map(course => ({
      id: course.courseId, // Use the actual course ID from the database
      code: course.courseCode,
      title: course.courseTitle,
      units: course.units,
      type: course.type as 'C' | 'E'
    }))
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Course Registration</h1>
        
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex items-center gap-1"
            disabled={loading || registrationData.status !== 'approved'}
            onClick={() => router.push('/student/courses/print')}
          >
            <Download className="h-4 w-4" />
            <span>Download Slip</span>
          </Button>
          
          <Button 
            onClick={() => handleOpenModal('register')} 
            size="sm" 
            className="bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1"
            disabled={loading || saving || registrationData.totalCourses > 0}
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Submit for HOD Review</span>
              </>
            )}
        </Button>
      </div>
      </div>

      {/* Registration Summary Card */}
      <Card className="mb-8 bg-white border border-gray-200">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold mb-1">Registration Summary</h2>
              <p className="text-sm text-gray-500">
                {currentSession} Academic Session
              </p>
            </div>
            
            <div className="flex flex-wrap gap-6">
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <div className="mt-1">{getStatusBadge()}</div>
              </div>
              
              <div>
                <p className="text-sm text-gray-500">Total Courses</p>
                <p className="font-medium">{registrationData.totalCourses}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-500">Total Units</p>
                <p className="font-medium">{registrationData.totalUnits}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-4" />
          <p className="text-gray-500">Loading your registered courses...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-md">
          <p className="font-medium">Error</p>
          <p>{error}</p>
          <Button 
            onClick={() => window.location.reload()}
            variant="outline"
            className="mt-4"
          >
            Retry
          </Button>
              </div>
      ) : (
        <>
          {/* First Semester Courses */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-indigo-600" />
                <span>First Semester Courses</span>
              </h2>
              
              {registrationData.status === 'pending' && (
                <Button 
                  onClick={() => handleOpenModal('edit', 'first')} 
                  variant="outline" 
                  size="sm" 
                  className="flex items-center gap-1"
                  disabled={saving}
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Button>
              )}
            </div>
            
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3 text-left">S/N</th>
                      <th className="px-4 py-3 text-left">Course Code</th>
                      <th className="px-4 py-3 text-left">Course Title</th>
                      <th className="px-4 py-3 text-center">Units</th>
                      <th className="px-4 py-3 text-center">Type</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-sm">
                    {firstSemesterCourses.length > 0 ? (
                      firstSemesterCourses.map((course) => (
                        <tr key={course.sn} className="hover:bg-gray-50">
                          <td className="px-4 py-3">{course.sn}</td>
                          <td className="px-4 py-3 font-medium">{course.courseCode}</td>
                          <td className="px-4 py-3">{course.courseTitle}</td>
                          <td className="px-4 py-3 text-center">{course.units}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                              course.type === 'C' 
                                ? 'bg-blue-50 text-blue-700' 
                                : 'bg-amber-50 text-amber-700'
                            }`}>
                              {course.type === 'C' ? 'Compulsory' : 'Elective'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                          No courses registered for first semester.
                        </td>
                    </tr>
                    )}
                  </tbody>
                  {firstSemesterCourses.length > 0 && (
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan={3} className="px-4 py-3 text-right font-medium">
                          Total Units:
                        </td>
                        <td className="px-4 py-3 text-center font-medium">
                          {firstSemesterCourses.reduce((sum, course) => sum + course.units, 0)}
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
              </div>
            </div>

          {/* Second Semester Courses */}
            <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-indigo-600" />
                <span>Second Semester Courses</span>
              </h2>
              
              {registrationData.status === 'pending' && (
                <Button 
                  onClick={() => handleOpenModal('edit', 'second')} 
                  variant="outline" 
                  size="sm" 
                  className="flex items-center gap-1"
                  disabled={saving}
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Button>
              )}
            </div>
            
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3 text-left">S/N</th>
                      <th className="px-4 py-3 text-left">Course Code</th>
                      <th className="px-4 py-3 text-left">Course Title</th>
                      <th className="px-4 py-3 text-center">Units</th>
                      <th className="px-4 py-3 text-center">Type</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-sm">
                    {secondSemesterCourses.length > 0 ? (
                      secondSemesterCourses.map((course) => (
                        <tr key={course.sn} className="hover:bg-gray-50">
                          <td className="px-4 py-3">{course.sn}</td>
                          <td className="px-4 py-3 font-medium">{course.courseCode}</td>
                          <td className="px-4 py-3">{course.courseTitle}</td>
                          <td className="px-4 py-3 text-center">{course.units}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                              course.type === 'C' 
                                ? 'bg-blue-50 text-blue-700' 
                                : 'bg-amber-50 text-amber-700'
                            }`}>
                              {course.type === 'C' ? 'Compulsory' : 'Elective'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                          No courses registered for second semester.
                        </td>
                    </tr>
                    )}
                  </tbody>
                  {secondSemesterCourses.length > 0 && (
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan={3} className="px-4 py-3 text-right font-medium">
                          Total Units:
                        </td>
                        <td className="px-4 py-3 text-center font-medium">
                          {secondSemesterCourses.reduce((sum, course) => sum + course.units, 0)}
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </div>
        </>
      )}
      
      {/* Course Registration Modal */}
      <CourseRegistrationModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        mode={modalMode}
        existingCourses={modalMode === 'edit' ? getExistingCourses() : []}
        onSave={handleSaveCourses}
      />
    </div>
  )
}