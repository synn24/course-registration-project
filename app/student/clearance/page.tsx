'use client'

import { useState, useEffect } from 'react'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BookOpen, Building2, GraduationCap, ActivitySquare, Eye, Upload, Pencil, CheckCircle, Printer } from 'lucide-react'
import Link from 'next/link'
import DepartmentalClearanceModal from '@/features/student/components/DepartmentalClearanceModal'
import SubmitClearanceModal from '@/features/student/components/SubmitClearanceModal'
import { useAuth } from '@/lib/hooks/useAuth'
import { getClearanceDepartments, getStudentClearanceSubmissions, submitClearance } from '@/lib/supabase/database'
import { useToast } from '@/hooks/use-toast'
import React from 'react'
import { useRouter } from 'next/navigation'

interface DepartmentCardProps {
  icon: React.ReactNode
  department: string
  status: string
  document: string
  submittedOn: string
  reviewedBy: string
  feedback: string
  canSubmit?: boolean
  canView?: boolean
  canEdit?: boolean
  canReSubmit?: boolean
  onSubmitClick?: () => void
  onViewClick?: () => void
  onEditClick?: () => void
  onReSubmitClick?: () => void
}

const DepartmentCard = ({
  icon,
  department,
  status,
  document,
  submittedOn,
  reviewedBy,
  feedback,
  canSubmit = false,
  canView = false,
  canEdit = false,
  canReSubmit = false,
  onSubmitClick,
  onViewClick,
  onEditClick,
  onReSubmitClick
}: DepartmentCardProps) => {
  const statusColor = 
    status === 'Approved' ? 'bg-green-100 text-green-800' :
    status === 'Rejected' ? 'bg-red-100 text-red-800' :
    status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 
    'bg-transparent';

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-start mb-4">
        <div className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-lg text-indigo-600 mr-3">
          {icon}
        </div>
        <h3 className="text-lg font-medium text-gray-900">{department}</h3>
      </div>

      <div className="space-y-2.5">
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Status</span>
          <span className={`text-sm rounded-full px-3 py-0.5 ${statusColor}`}>
            {status !== '---' ? status : '---'}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Document</span>
          <span className="text-sm text-gray-800">{document}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Submitted On:</span>
          <span className="text-sm text-gray-800">{submittedOn}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Reviewed by</span>
          <span className="text-sm text-gray-800">{reviewedBy}</span>
        </div>

        <div className="flex justify-between items-start">
          <span className="text-sm text-gray-600">Feedback</span>
          <span className="text-sm text-gray-800 text-right max-w-[220px]">
            {feedback}
          </span>
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        {canSubmit && (
          <Button
            onClick={onSubmitClick}
            className="flex-1 flex justify-center items-center gap-2 bg-white text-indigo-600 border border-indigo-200 rounded-md px-3 py-2 text-sm font-medium hover:bg-indigo-50 transition-colors"
          >
            Submit Details
            <Upload className="w-4 h-4" />
          </Button>
        )}
        
        {canView && (
          <Button
            onClick={onViewClick}
            className="flex-1 flex justify-center items-center gap-2 bg-white text-indigo-600 border border-indigo-200 rounded-md px-3 py-2 text-sm font-medium hover:bg-indigo-50 transition-colors"
          >
            View Details
            <Eye className="w-4 h-4" />
          </Button>
        )}
        
        {canEdit && (
          <Button
            onClick={onEditClick}
            className="flex-1 flex justify-center items-center gap-2 bg-indigo-600 text-white rounded-md px-3 py-2 text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            Edit
            <Pencil className="w-4 h-4" />
          </Button>
        )}
        
        {canReSubmit && (
          <Button
            onClick={onReSubmitClick}
            className="flex-1 flex justify-center items-center gap-2 bg-indigo-600 text-white rounded-md px-3 py-2 text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            Re-Submit
            <Upload className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  )
}

const StatusCard = ({ title, count, color }: { title: string; count: number; color: string }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-medium text-gray-800">{title}</h3>
        <div className={`w-7 h-7 rounded-full flex items-center justify-center ${color}`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            {title === 'Approved' && (
              <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            )}
            {title === 'Rejected' && (
              <g>
                <path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
            {title === 'Pending' && (
              <g>
                <path d="M12 8V12L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
              </g>
            )}
          </svg>
        </div>
      </div>
      <p className="text-3xl font-semibold text-gray-900 mt-3">{count}</p>
    </div>
  )
}

export default function StudentClearancePage() {
  const { profile } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // State for modals
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [submitModalOpen, setSubmitModalOpen] = useState(false)
  const [selectedDepartment, setSelectedDepartment] = useState<any>(null)
  
  // State for clearance data
  const [departments, setDepartments] = useState<any[]>([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [currentSession] = useState('2024/2025')
  
  // Fetch departments and submissions
  useEffect(() => {
    const fetchClearanceData = async () => {
      if (!profile?.id) {
        setLoading(false)
        return
      }
      
      setLoading(true)
      setError(null) // Reset error state
      
      try {
        // Fetch all clearance departments
        const departmentsData = await getClearanceDepartments()
        
        if (!departmentsData || departmentsData.length === 0) {
          // Initialize with empty departments if none returned
          setDepartments([])
          setSubmissions([])
          setLoading(false)
          return
        }
        
        setDepartments(departmentsData)
        
        // Fetch student's submissions
        try {
          const { data: submissionsData, error: submissionsError } = await getStudentClearanceSubmissions(
            profile.id,
            currentSession
          )
          
          if (submissionsError) {
            console.error('Error fetching submissions:', submissionsError)
            // Don't set error here, just log it and continue with empty submissions
            setSubmissions([])
          } else {
            setSubmissions(submissionsData || [])
          }
        } catch (submissionErr) {
          console.error('Error in submissions fetch:', submissionErr)
          // Continue with empty submissions
          setSubmissions([])
        }
      } catch (err) {
        console.error('Error fetching clearance data:', err)
        setError('An unexpected error occurred. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    
    fetchClearanceData()
  }, [profile?.id, currentSession])
  
  // Process departments and submissions into a combined data structure
  const clearanceData = React.useMemo(() => {
    // Use hardcoded departments if API fails
    const fallbackDepartments = [
      { id: 'library', name: 'Library Department' },
      { id: 'bursary', name: 'Bursary Department' },
      { id: 'sports', name: 'Sport Department' },
      { id: 'computer-science', name: 'Computer Science Department' },
      { id: 'student-affairs', name: 'Student Affairs Department' }
    ]
    
    // Use departments from API or fallback if empty
    const departmentsToUse = departments.length > 0 ? departments : fallbackDepartments
    
    // Map department icons
    const getDepartmentIcon = (name: string) => {
      if (name.toLowerCase().includes('library')) return <BookOpen className="w-4 h-4" />
      if (name.toLowerCase().includes('bursary')) return <Building2 className="w-4 h-4" />
      if (name.toLowerCase().includes('sport')) return <ActivitySquare className="w-4 h-4" />
      return <GraduationCap className="w-4 h-4" />
    }
    
    // Process departments and submissions
    const processedDepartments = departmentsToUse.map(dept => {
      // Find matching submission
      const submission = submissions.find(sub => 
        sub.department_id === dept.id || 
        (sub.department && sub.department.id === dept.id)
      )
      
      // Format the data
      return {
        id: dept.id,
        name: dept.name,
        icon: getDepartmentIcon(dept.name),
        status: submission ? submission.status.charAt(0).toUpperCase() + submission.status.slice(1) : '---',
        document: submission ? 
          (submission.documents?.documentName || 'Document') : 
          '---',
        documentUrl: submission?.documents?.document || null,
        submittedOn: submission ? 
          new Date(submission.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 
          '---',
        reviewedBy: submission?.reviewer ? 
          `${submission.reviewer.first_name} ${submission.reviewer.last_name}` : 
          'Not Yet',
        feedback: submission?.feedback || 'Nill',
        formData: submission?.documents || {}
      }
    })
    
    // Calculate statistics
    const approved = processedDepartments.filter(d => d.status === 'Approved').length
    const rejected = processedDepartments.filter(d => d.status === 'Rejected').length
    const pending = processedDepartments.filter(d => d.status === 'Pending').length
    
    return {
      totalDepartments: processedDepartments.length,
      clearedDepartments: approved,
      statusSummary: {
        approved,
        rejected,
        pending
      },
      departments: processedDepartments
    }
  }, [departments, submissions])
  
  const progressPercentage = clearanceData.totalDepartments > 0 
    ? (clearanceData.clearedDepartments / clearanceData.totalDepartments) * 100
    : 0

  const handleViewDetails = (department: any) => {
    setSelectedDepartment(department)
    setDetailsModalOpen(true)
  }

  const handleSubmit = (department: any) => {
    setSelectedDepartment(department)
    setSubmitModalOpen(true)
  }

  const handleReSubmit = () => {
    setDetailsModalOpen(false)
    setTimeout(() => {
      setSubmitModalOpen(true)
    }, 100)
  }

  const handleFormSubmit = async (data: any) => {
    if (!profile?.id || !selectedDepartment) {
      toast({
        title: "Error",
        description: "Missing required information for submission.",
        variant: "destructive"
      })
      return
    }
    
    try {
      // Add department-specific validation here
      switch (selectedDepartment.name) {
        case 'Bursary Department':
          if (!data.document) {
            toast({
              title: "Missing Document",
              description: "Please upload your payment receipt.",
              variant: "destructive"
            })
            return
          }
          break;
          
        case 'Library Department':
          if (!data.libraryId || !data.document) {
            toast({
              title: "Missing Information",
              description: "Please provide your Library ID and upload the clearance form.",
              variant: "destructive"
            })
            return
          }
          break;
          
        case 'Computer Science Department':
          if (!data.projectTopic || !data.supervisorName || !data.document) {
            toast({
              title: "Missing Information",
              description: "Please provide your project topic, supervisor name, and upload the project document.",
              variant: "destructive"
            })
            return
          }
          break;
          
        case 'Sport Department':
          if (!data.sportsIdNumber || !data.document) {
            toast({
              title: "Missing Information",
              description: "Please provide your Sports ID number and upload your ID card.",
              variant: "destructive"
            })
            return
          }
          break;
      }
      
      // Format the documents data to include Cloudinary URL and other fields
      const documentData = {
        ...data,
        documentUrl: data.document, // Store the Cloudinary URL
        uploadedAt: new Date().toISOString()
      };
      
      // Prepare submission data
      const submissionData = {
        student_id: profile.id,
        department_id: selectedDepartment.id,
        session: currentSession,
        documents: documentData, // Store the formatted document data in the JSONB field
        status: 'pending' as const
      }
      
      console.log('Saving clearance submission with data:', submissionData);
      
      // Submit to database
      const { data: result, error } = await submitClearance(submissionData)
      
      if (error) {
        console.error('Error submitting clearance:', error)
        toast({
          title: "Submission Failed",
          description: (typeof error === "object" && error !== null && "message" in error && typeof (error as any).message === "string")
            ? (error as any).message
            : "Failed to submit your clearance. Please try again.",
          variant: "destructive"
        })
        return
      }
      
      console.log('Clearance submission saved successfully:', result);
      
      // Refresh the submissions data to get the latest state
      try {
        const { data: refreshedData } = await getStudentClearanceSubmissions(profile.id, currentSession);
        if (refreshedData) {
          setSubmissions(refreshedData);
          console.log('Updated submissions state with fresh data:', refreshedData);
        }
      } catch (refreshError) {
        console.error('Error refreshing submissions data:', refreshError);
        // Continue anyway, as the submission was successful
      }
      
      // Close modal
      setSubmitModalOpen(false)
      
      // Show success message
      toast({
        title: "Submission Successful",
        description: `Your clearance for ${selectedDepartment.name} has been submitted successfully.`,
        variant: "default"
      })
    } catch (err) {
      console.error('Error in form submission:', err)
      toast({
        title: "Submission Failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      })
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        <p className="mt-4 text-gray-600">Loading your clearance data...</p>
      </div>
    )
  }

  // Show UI even if there's an error, but display error message at top
  return (
    <div className="space-y-6 max-w-6xl">
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-4">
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
      )}
    
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">My Clearance</h1>
        
        {/* Print button - only show if all clearances are approved */}
        {clearanceData.statusSummary.approved === clearanceData.totalDepartments && clearanceData.totalDepartments > 0 && (
          <Button
            onClick={() => router.push('/student/clearance/print')}
            className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
          >
            <Printer className="h-4 w-4" />
            Print Clearance Form
          </Button>
        )}
      </div>
      
      {/* Print notification - only show if all clearances are approved */}
      {clearanceData.statusSummary.approved === clearanceData.totalDepartments && clearanceData.totalDepartments > 0 && (
        <div className="bg-green-50 border border-green-200 p-4 rounded-md flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <span className="text-green-800 font-medium">All clearances approved! You can now print your clearance form.</span>
        </div>
      )}

      {/* Progress Tracker */}
      <div className="space-y-1">
        <p className="text-sm text-gray-700">
          Track your final year clearance progress across all departments
        </p>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Progress value={progressPercentage} className="h-3 bg-gray-100" indicatorClassName="bg-indigo-500" />
          </div>
          <span className="text-sm text-gray-800 whitespace-nowrap">
            {clearanceData.clearedDepartments} of {clearanceData.totalDepartments} Cleared
          </span>
        </div>
      </div>

      {/* Status Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatusCard title="Approved" count={clearanceData.statusSummary.approved} color="bg-green-100 text-green-700" />
        <StatusCard title="Rejected" count={clearanceData.statusSummary.rejected} color="bg-red-100 text-red-700" />
        <StatusCard title="Pending" count={clearanceData.statusSummary.pending} color="bg-indigo-100 text-indigo-700" />
      </div>

      {/* Department Cards - Always show these regardless of API errors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {clearanceData.departments.map((dept) => (
          <DepartmentCard 
            key={dept.id}
            icon={dept.icon}
            department={dept.name}
            status={dept.status}
            document={dept.document}
            submittedOn={dept.submittedOn}
            reviewedBy={dept.reviewedBy}
            feedback={dept.feedback}
            canSubmit={dept.status === '---'}
            canView={dept.status !== '---'}
            canEdit={dept.status === 'Pending'}
            canReSubmit={dept.status === 'Rejected'}
            onSubmitClick={() => handleSubmit(dept)}
            onViewClick={() => handleViewDetails(dept)}
            onEditClick={() => handleSubmit(dept)}
            onReSubmitClick={() => handleSubmit(dept)}
          />
        ))}
      </div>

      {/* Modals */}
      {selectedDepartment && (
        <>
          <DepartmentalClearanceModal
            isOpen={detailsModalOpen}
            onClose={() => setDetailsModalOpen(false)}
            departmentName={selectedDepartment.name}
            data={{
              status: selectedDepartment.status,
              document: selectedDepartment.documentUrl,
              documentName: selectedDepartment.document,
              submittedOn: selectedDepartment.submittedOn,
              reviewedBy: selectedDepartment.reviewedBy,
              feedback: selectedDepartment.feedback,
              ...selectedDepartment.formData
            }}
            onReSubmit={selectedDepartment.status === 'Rejected' ? handleReSubmit : undefined}
          />
          <SubmitClearanceModal
            isOpen={submitModalOpen}
            onClose={() => setSubmitModalOpen(false)}
            departmentName={selectedDepartment.name}
            isResubmit={selectedDepartment.status === 'Rejected' || selectedDepartment.status === 'Pending'}
            initialData={selectedDepartment.formData}
            onSubmit={handleFormSubmit}
          />
        </>
      )}
    </div>
  )
}