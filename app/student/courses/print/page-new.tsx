'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Printer, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { supabase } from '@/lib/supabase/client'

interface Course {
  code: string
  title: string
  units: number
  status: string
}

export default function CourseRegistrationPrint() {
  const router = useRouter()
  const { profile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [studentData, setStudentData] = useState({
    name: "",
    matric: "",
    level: "",
    department: "",
    faculty: "",
    session: "2024/2025",
    semester: "First & Second Semester",
    advisor: "",
    cgpa: ""
  })
  const [firstSemesterCourses, setFirstSemesterCourses] = useState<Course[]>([])
  const [secondSemesterCourses, setSecondSemesterCourses] = useState<Course[]>([])
  
  // Fetch student data and registered courses
  useEffect(() => {
    const fetchData = async () => {
      if (!profile?.id) {
        return
      }
      
      setLoading(true)
      
      try {
        // Fetch student profile data
        const { data: userData, error: userError } = await supabase
          .from('profiles')
          .select(`
            *,
            departments:department_id(*)
          `)
          .eq('id', profile.id)
          .single()
        
        if (userError) {
          console.error('Error fetching user data:', userError)
          return
        }
        
        // Fetch department data for HOD and advisor information
        const { data: departmentData, error: deptError } = await supabase
          .from('departments')
          .select('*')
          .eq('id', userData.department_id)
          .single()
        
        if (deptError) {
          console.error('Error fetching department data:', deptError)
        }
        
        // Fetch first semester courses
        const { data: firstSemesterData, error: firstSemesterError } = await supabase
          .from('course_registrations')
          .select(`
            *,
            course:course_id(*)
          `)
          .eq('student_id', profile.id)
          .eq('session', '2024/2025')
          .eq('semester', 1)
        
        // Fetch second semester courses
        const { data: secondSemesterData, error: secondSemesterError } = await supabase
          .from('course_registrations')
          .select(`
            *,
            course:course_id(*)
          `)
          .eq('student_id', profile.id)
          .eq('session', '2024/2025')
          .eq('semester', 2)
        
        if (firstSemesterError || secondSemesterError) {
          console.error('Error fetching courses:', firstSemesterError || secondSemesterError)
        }
        
        // Format student data
        setStudentData({
          name: `${userData.first_name || ''} ${userData.last_name || ''}`.trim(),
          matric: userData.matric_number || '',
          level: userData.level ? `${userData.level}L` : '400L',
          department: userData.departments?.name || 'Computer Science',
          faculty: userData.departments?.faculty || 'School of Information and Communication Technology',
          session: '2024/2025',
          semester: 'First & Second Semester',
          advisor: departmentData?.level_advisor || 'Dr. (Mrs.) A.O. Balogun',
          cgpa: userData.cgpa || '4.00'
        })
        
        // Format courses
        if (firstSemesterData) {
          const formattedFirstSemester = firstSemesterData.map(registration => ({
            code: registration.course.course_code,
            title: registration.course.course_title,
            units: registration.course.credit_units,
            status: registration.course.course_type === 'C' ? 'Core' : 'Elective'
          }))
          setFirstSemesterCourses(formattedFirstSemester)
        }
        
        if (secondSemesterData) {
          const formattedSecondSemester = secondSemesterData.map(registration => ({
            code: registration.course.course_code,
            title: registration.course.course_title,
            units: registration.course.credit_units,
            status: registration.course.course_type === 'C' ? 'Core' : 'Elective'
          }))
          setSecondSemesterCourses(formattedSecondSemester)
        }
      } catch (err) {
        console.error('Error fetching data:', err)
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [profile?.id])
  
  // Automatically trigger print dialog when component mounts and data is loaded
  useEffect(() => {
    if (!loading) {
      // Small delay to ensure page is fully rendered
      const timer = setTimeout(() => {
        window.print()
      }, 500)
      
      return () => clearTimeout(timer)
    }
  }, [loading])
  
  // Calculate total units
  const totalUnits = 
    firstSemesterCourses.reduce((sum, course) => sum + course.units, 0) + 
    secondSemesterCourses.reduce((sum, course) => sum + course.units, 0)
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your course registration form...</p>
        </div>
      </div>
    )
  }
  
  return (
    <>
      {/* Navigation bar - only visible on screen, hidden when printing */}
      <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between print:hidden">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => router.back()}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        
        <Button 
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700"
        >
          <Printer className="h-4 w-4" />
          Print
        </Button>
      </div>
    
      {/* Print content */}
      <div className="max-w-4xl mx-auto p-8 bg-white print:p-6">
        {/* Institution header */}
        <div className="text-center mb-6 pb-4 border-b border-gray-300">
          <div className="flex justify-center items-center gap-4">
            <div className="relative w-16 h-16">
              <Image 
                src="/futminna.png" 
                alt="FUTMINNA Logo" 
                fill
                style={{ objectFit: 'contain' }} 
                priority
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">FEDERAL UNIVERSITY OF TECHNOLOGY, MINNA</h1>
              <h2 className="text-base font-semibold text-gray-700">{studentData.faculty}</h2>
              <h3 className="text-sm font-medium text-gray-600">{studentData.department}</h3>
            </div>
          </div>
          <h4 className="mt-4 text-lg font-bold uppercase text-gray-900">Course Registration Form</h4>
          <p className="text-sm text-gray-600">{studentData.session} Academic Session • {studentData.semester}</p>
        </div>

        {/* Student information */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="space-y-2">
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Student Name:</p>
              <p className="text-sm text-gray-900">{studentData.name}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Matric Number:</p>
              <p className="text-sm text-gray-900">{studentData.matric}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Level:</p>
              <p className="text-sm text-gray-900">{studentData.level}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">CGPA:</p>
              <p className="text-sm text-gray-900">{studentData.cgpa}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Department:</p>
              <p className="text-sm text-gray-900">{studentData.department}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Faculty:</p>
              <p className="text-sm text-gray-900">{studentData.faculty}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Academic Session:</p>
              <p className="text-sm text-gray-900">{studentData.session}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Semester:</p>
              <p className="text-sm text-gray-900">{studentData.semester}</p>
            </div>
          </div>
        </div>

        {/* First Semester Courses */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">First Semester Courses</h3>
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">S/N</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Course Code</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Course Title</th>
                <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-700">Units</th>
                <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {firstSemesterCourses.length > 0 ? (
                firstSemesterCourses.map((course, index) => (
                  <tr key={`first-${index}`} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">{index + 1}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm font-medium text-gray-800">{course.code}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">{course.title}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm text-center text-gray-800">{course.units}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm text-center text-gray-800">
                      <span className={
                        course.status === 'Core' ? 'bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs font-medium' :
                        course.status === 'Elective' ? 'bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full text-xs font-medium' :
                        'bg-gray-100 text-gray-800 px-2 py-0.5 rounded-full text-xs font-medium'
                      }>
                        {course.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="border border-gray-300 px-4 py-3 text-sm text-center text-gray-500">
                    No courses registered for first semester
                  </td>
                </tr>
              )}
              {firstSemesterCourses.length > 0 && (
                <tr className="bg-gray-50 font-medium">
                  <td colSpan={3} className="border border-gray-300 px-4 py-2 text-sm text-right text-gray-800">First Semester Total Units:</td>
                  <td className="border border-gray-300 px-4 py-2 text-sm text-center text-gray-800">
                    {firstSemesterCourses.reduce((sum, course) => sum + course.units, 0)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2"></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Second Semester Courses */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">Second Semester Courses</h3>
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">S/N</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Course Code</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Course Title</th>
                <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-700">Units</th>
                <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {secondSemesterCourses.length > 0 ? (
                secondSemesterCourses.map((course, index) => (
                  <tr key={`second-${index}`} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">{index + 1}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm font-medium text-gray-800">{course.code}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">{course.title}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm text-center text-gray-800">{course.units}</td>
                    <td className="border border-gray-300 px-4 py-2 text-sm text-center text-gray-800">
                      <span className={
                        course.status === 'Core' ? 'bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs font-medium' :
                        course.status === 'Elective' ? 'bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full text-xs font-medium' :
                        'bg-gray-100 text-gray-800 px-2 py-0.5 rounded-full text-xs font-medium'
                      }>
                        {course.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="border border-gray-300 px-4 py-3 text-sm text-center text-gray-500">
                    No courses registered for second semester
                  </td>
                </tr>
              )}
              {secondSemesterCourses.length > 0 && (
                <tr className="bg-gray-50 font-medium">
                  <td colSpan={3} className="border border-gray-300 px-4 py-2 text-sm text-right text-gray-800">Second Semester Total Units:</td>
                  <td className="border border-gray-300 px-4 py-2 text-sm text-center text-gray-800">
                    {secondSemesterCourses.reduce((sum, course) => sum + course.units, 0)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2"></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Total Units */}
        <div className="mb-6">
          <div className="bg-gray-100 p-3 border border-gray-300 rounded-md">
            <p className="text-right font-medium text-gray-800">
              Total Units for Academic Session: <span className="font-bold">{totalUnits}</span>
            </p>
          </div>
        </div>
        
        {/* Signatures section */}
        <div className="grid grid-cols-3 gap-6 mt-12">
          <div>
            <div className="border-t border-gray-300 h-8"></div>
            <p className="text-sm font-medium text-gray-700 text-center">Student's Signature</p>
            <p className="text-xs text-gray-500 text-center">Date: {new Date().toLocaleDateString('en-GB')}</p>
          </div>
          
          <div>
            <div className="border-t border-gray-300 h-8 relative">
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="text-gray-500 italic text-sm">Signed</div>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700 text-center">Level Advisor's Signature</p>
            <p className="text-xs text-gray-500 text-center">{studentData.advisor}</p>
            <p className="text-xs text-gray-500 text-center">Date: {new Date().toLocaleDateString('en-GB')}</p>
          </div>
          
          <div>
            <div className="border-t border-gray-300 h-8 relative">
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="text-gray-500 italic text-sm">Signed</div>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700 text-center">HOD's Signature</p>
            <p className="text-xs text-gray-500 text-center">Date: {new Date().toLocaleDateString('en-GB')}</p>
          </div>
        </div>
        
        {/* Footer */}
        <div className="mt-8 text-center text-xs text-gray-500 print:fixed print:bottom-4 print:left-0 print:right-0">
          <p>This document is computer-generated and is valid without signature if it bears the institution's stamp.</p>
          <p className="mt-1">Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>
      
      {/* Print-specific styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 0.5cm;
          }
          
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </>
  )
} 