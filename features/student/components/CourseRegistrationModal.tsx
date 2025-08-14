'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Search, X, Check, Loader2 } from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { getCoursesByDepartmentLevelSession } from '@/lib/supabase/database'

interface Course {
  id: string
  code: string
  title: string
  units: number
  type: 'C' | 'E'
  prerequisite?: string
  lecturer?: string
}

interface CourseRegistrationModalProps {
  isOpen: boolean
  onClose: () => void
  mode: 'register' | 'edit'
  existingCourses?: Course[]
  availableCourses?: Course[] // This will be used as a fallback
  onSave: (courses: Course[], session: string, semester: string) => void
}

export default function CourseRegistrationModal({ 
  isOpen, 
  onClose, 
  mode, 
  existingCourses = [],
  availableCourses = [], 
  onSave 
}: CourseRegistrationModalProps) {
  const { profile } = useAuth()
  const [selectedSession, setSelectedSession] = useState<string>('2024/2025')
  const [selectedSemester, setSelectedSemester] = useState<string>('')
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null)
  const [displayedCourses, setDisplayedCourses] = useState<Course[]>([])
  const [firstSemesterCourses, setFirstSemesterCourses] = useState<Course[]>([])
  const [secondSemesterCourses, setSecondSemesterCourses] = useState<Course[]>([])
  const [selectedCourses, setSelectedCourses] = useState<Course[]>(existingCourses)
  const [showCourses, setShowCourses] = useState(mode === 'edit')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState<'All' | 'C' | 'E'>('All')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Sample outstanding courses (failed courses)
  const outstandingCourses: Course[] = []

  const sessions = ['2024/2025', '2023/2024', '2022/2023']
  const semesters = [
    { value: 'first', label: 'First Semester' },
    { value: 'second', label: 'Second Semester' }
  ]
  
  // Update level based on session
  useEffect(() => {
    if (!profile) return;
    
    // Default level is the student's current level
    let level = profile.level || 400;
    
    // If session is previous year, reduce level by 100
    if (selectedSession === '2023/2024') {
      level = level - 100;
    }
    // If session is two years ago, reduce level by 200
    else if (selectedSession === '2022/2023') {
      level = level - 200;
    }
    
    // Ensure level doesn't go below 100
    level = Math.max(100, level);
    
    setSelectedLevel(level);
    console.log(`Updated level to ${level} for session ${selectedSession}`);
  }, [selectedSession, profile]);

  // Fetch courses when modal opens in edit mode
  useEffect(() => {
    if (!isOpen || !profile?.department_id) return;
    
    if (mode === 'edit') {
      // In edit mode, use the provided availableCourses
      if (selectedSemester === 'first') {
        setDisplayedCourses(firstSemesterCourses);
      } else if (selectedSemester === 'second') {
        setDisplayedCourses(secondSemesterCourses);
      }
    }
    
    // Don't automatically fetch courses on open anymore
    // Let the user select session and semester and click the button
    
  }, [isOpen, mode, selectedSemester, firstSemesterCourses, secondSemesterCourses]);

  // Update displayed courses when semester changes
  useEffect(() => {
    if (selectedSemester === 'first') {
      setDisplayedCourses(firstSemesterCourses);
      console.log('Displaying first semester courses:', firstSemesterCourses.length);
    } else if (selectedSemester === 'second') {
      setDisplayedCourses(secondSemesterCourses);
      console.log('Displaying second semester courses:', secondSemesterCourses.length);
    }
  }, [selectedSemester, firstSemesterCourses, secondSemesterCourses]);

  const handleDisplayCourses = () => {
    if (selectedSession && selectedSemester) {
      // Fetch courses when the user clicks the button
      fetchCourses();
      setShowCourses(true);
    }
  }

  // Separate fetchCourses function that can be called from multiple places
  const fetchCourses = async () => {
    if (!profile?.department_id) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Use the selectedLevel which is dynamically calculated based on the session
      const levelToUse = selectedLevel || profile.level || 400;
      
      // Log the parameters being used for debugging
      console.log('Fetching courses with params:', {
        departmentId: profile.department_id,
        level: levelToUse,
        session: selectedSession
      });
      
      const { data, error } = await getCoursesByDepartmentLevelSession(
        profile.department_id,
        levelToUse,
        selectedSession
      );
      
      if (error) {
        console.error('Error fetching courses:', error);
        setError('Failed to load courses. Please try again.');
        return;
      }
      
      if (data) {
        console.log('Courses fetched successfully:', {
          totalCourses: data.allCourses.length,
          firstSemester: data.firstSemester.length,
          secondSemester: data.secondSemester.length
        });
        
        // Convert database courses to the format expected by the component
        const convertCourse = (dbCourse: any): Course => ({
          id: dbCourse.id,
          code: dbCourse.course_code,
          title: dbCourse.course_title,
          units: dbCourse.credit_units,
          type: dbCourse.course_type
        });
        
        const firstSemester = data.firstSemester.map(convertCourse);
        const secondSemester = data.secondSemester.map(convertCourse);
        
        setFirstSemesterCourses(firstSemester);
        setSecondSemesterCourses(secondSemester);
        
        // If semester is already selected, update displayed courses
        if (selectedSemester === 'first') {
          setDisplayedCourses(firstSemester);
        } else if (selectedSemester === 'second') {
          setDisplayedCourses(secondSemester);
        }
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleCourseSelection = (course: Course) => {
    const isCurrentlySelected = selectedCourses.some(c => c.id === course.id)
    if (isCurrentlySelected) {
      setSelectedCourses(prev => prev.filter(c => c.id !== course.id))
    } else {
      setSelectedCourses(prev => [...prev, course])
    }
  }

  const handleSave = () => {
    // Make sure we're passing the selected semester along with the courses
    onSave(selectedCourses, selectedSession, selectedSemester)
    handleClose()
  }

  const handleClose = () => {
    setShowCourses(false)
    setSelectedSession('2024/2025')
    setSelectedSemester('')
    setDisplayedCourses([])
    setSelectedCourses(existingCourses)
    setSearchTerm('')
    setActiveFilter('All')
    onClose()
  }

  const getFilteredCourses = () => {
    let filtered = displayedCourses

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(course => 
        course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply type filter
    if (activeFilter !== 'All') {
      filtered = filtered.filter(course => course.type === activeFilter)
    }

    return filtered
  }

  const isSelected = (course: Course) => {
    return selectedCourses.some(c => c.id === course.id)
  }

  const totalSelectedUnits = selectedCourses.reduce((total, course) => total + course.units, 0)

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-hidden p-0 sm:rounded-lg border-0">
        {/* Custom Header */}
        <div className="px-5 py-4 border-b border-gray-200 bg-white flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Course Registration
          </h2>
          <button
            onClick={handleClose}
            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {!showCourses ? (
            // Initial selection step
            <div className="px-5 py-5 space-y-5">
              <p className="text-gray-600 text-sm">
                Choose the session and semester you want to register courses for.
              </p>
              
              {/* Session and Semester Selection in Rows */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Select Academic Session</label>
                  <Select value={selectedSession} onValueChange={setSelectedSession}>
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue placeholder="Select Academic Session" />
                    </SelectTrigger>
                    <SelectContent>
                      {sessions.map((session) => (
                        <SelectItem key={session} value={session}>
                          {session}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Select Semester</label>
                  <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue placeholder="Select Semester" />
                    </SelectTrigger>
                    <SelectContent>
                      {semesters.map((semester) => (
                        <SelectItem key={semester.value} value={semester.value}>
                          {semester.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-center pt-3 pb-4">
                <Button 
                  onClick={handleDisplayCourses}
                  disabled={!selectedSession || !selectedSemester || loading}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 h-10 text-sm font-medium w-full max-w-xs"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Loading Courses...
                    </>
                  ) : (
                    "Display Courses"
                  )}
                </Button>
              </div>
              
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              )}
            </div>
          ) : (
            // Course selection step
            <div className="px-5 py-5 space-y-5">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-4" />
                  <p className="text-gray-600">Loading courses...</p>
                </div>
              ) : error ? (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                  <p className="font-medium">Error</p>
                  <p>{error}</p>
                  <Button 
                    onClick={() => {
                      setError(null);
                      setShowCourses(false);
                    }}
                    variant="outline"
                    className="mt-4"
                  >
                    Go Back
                  </Button>
                </div>
              ) : (
                <>
                  {/* Available Courses Section */}
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-3 py-4">
                      Available Courses - {selectedSemester === 'first' ? 'First Semester' : 'Second Semester'}
                    </h3>
                    
                    {/* Search and Filter Row */}
                    <div className="space-y-2 mb-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                        <Input
                          placeholder="Search Courses"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-8 h-8 text-sm"
                        />
                      </div>
                      
                      <div className="flex items-center gap-1 py-4">
                        {['All', 'C', 'E'].map((filter) => (
                          <button
                            key={filter}
                            onClick={() => setActiveFilter(filter as any)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                              activeFilter === filter
                                ? 'bg-indigo-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {filter === 'C' ? 'Compulsory' : filter === 'E' ? 'Elective' : filter}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Available Courses Table */}
                    <div className="border border-gray-200 rounded-md overflow-hidden mb-5">
                      <div className="max-h-40 overflow-y-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50 sticky top-0 z-10">
                            <tr>
                              <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Code
                              </th>
                              <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Course Title
                              </th>
                              <th className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                                Units
                              </th>
                              <th className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                                Type
                              </th>
                              <th className="px-1 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                                Select
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {getFilteredCourses().length > 0 ? (
                              getFilteredCourses().map((course) => (
                                <tr 
                                  key={course.id}
                                  className={`hover:bg-gray-50 transition-colors cursor-pointer ${
                                    isSelected(course) ? 'bg-blue-50' : ''
                                  }`}
                                  onClick={() => toggleCourseSelection(course)}
                                >
                                  <td className="px-2 py-2 text-xs font-medium text-gray-900">
                                    {course.code}
                                  </td>
                                  <td className="px-2 py-2 text-xs text-gray-900">
                                    {course.title}
                                  </td>
                                  <td className="px-2 py-2 text-xs text-gray-900 text-center">
                                    {course.units}
                                  </td>
                                  <td className="px-2 py-2 text-xs text-gray-500 text-center">
                                    {course.type}
                                  </td>
                                  <td className="px-1 py-2 text-center">
                                    <div
                                      className={`inline-flex items-center justify-center w-4 h-4 rounded border transition-colors ${
                                        isSelected(course)
                                          ? 'bg-indigo-600 border-indigo-600 text-white'
                                          : 'border-gray-300 hover:border-indigo-400'
                                      }`}
                                    >
                                      {isSelected(course) && <Check className="h-2.5 w-2.5" />}
                                    </div>
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan={5} className="px-2 py-3 text-xs text-center text-gray-500">
                                  No courses available
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    
                    {/* Semester Switcher */}
                    <div className="flex justify-center space-x-2 mt-4">
                      <Button
                        variant={selectedSemester === 'first' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedSemester('first')}
                        className={selectedSemester === 'first' ? 'bg-indigo-600' : ''}
                      >
                        First Semester
                      </Button>
                      <Button
                        variant={selectedSemester === 'second' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedSemester('second')}
                        className={selectedSemester === 'second' ? 'bg-indigo-600' : ''}
                      >
                        Second Semester
                      </Button>
                    </div>
                  </div>

                  {/* Outstanding Courses Section */}
                  {outstandingCourses.length > 0 && (
                    <div className='py-4'>
                      <h3 className="text-base font-semibold text-gray-900 mb-3">Outstanding Courses</h3>
                      
                      <div className="border border-gray-200 rounded-md overflow-hidden">
                        <div className="max-h-40 overflow-y-auto">
                          <table className="w-full">
                            <thead className="bg-gray-50 sticky top-0 z-10">
                              <tr>
                                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Code
                                </th>
                                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  Course Title
                                </th>
                                <th className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                                  Units
                                </th>
                                <th className="px-1 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-14">
                                  Select
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {outstandingCourses.map((course) => (
                                <tr 
                                  key={course.id} 
                                  className={`hover:bg-gray-50 transition-colors cursor-pointer ${
                                    isSelected(course) ? 'bg-yellow-50' : ''
                                  }`}
                                  onClick={() => toggleCourseSelection(course)}
                                >
                                  <td className="px-2 py-2 text-xs font-medium text-gray-900">
                                    {course.code}
                                  </td>
                                  <td className="px-2 py-2 text-xs text-gray-900">
                                    {course.title}
                                  </td>
                                  <td className="px-2 py-2 text-xs text-gray-900 text-center">
                                    {course.units}
                                  </td>
                                  <td className="px-1 py-2 text-center">
                                    <div
                                      className={`inline-flex items-center justify-center w-4 h-4 rounded border transition-colors ${
                                        isSelected(course)
                                          ? 'bg-yellow-600 border-yellow-600 text-white'
                                          : 'border-gray-300 hover:border-yellow-400'
                                      }`}
                                    >
                                      {isSelected(course) && <Check className="h-2.5 w-2.5" />}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {showCourses && !loading && !error && (
          <div className="px-5 py-3 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
            <div className="text-xs text-gray-600">
              {selectedCourses.length} courses • {totalSelectedUnits} units
            </div>
            <div className="flex space-x-2">
              <Button 
                variant="outline"
                onClick={handleClose}
                className="px-4 py-1.5 h-8 text-xs font-medium"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSave}
                disabled={selectedCourses.length === 0}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 h-8 text-xs font-medium"
              >
                Save Selected Courses
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}