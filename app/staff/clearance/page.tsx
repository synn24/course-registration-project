'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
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
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  Loader2, 
  Download,
  Filter
} from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'
import { 
  getDepartmentPendingClearances, 
  updateClearanceStatus 
} from '@/lib/supabase/database'
import { supabase } from '@/lib/supabase/client'
import { ClearanceDocument } from '@/lib/types/clearance'

export default function StaffClearancePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { profile } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [departmentInfo, setDepartmentInfo] = useState({
    id: '',
    name: '',
    description: '',
    department: '',
    staff_id: '',
  })
  const [submissions, setSubmissions] = useState<any[]>([])
  const [filteredSubmissions, setFilteredSubmissions] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null)
  const [viewModalOpen, setViewModalOpen] = useState(false)
  const [approvalModalOpen, setApprovalModalOpen] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [processingAction, setProcessingAction] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState<'approved' | 'rejected'>('approved')
  
  // Get department from profile or URL
  const departmentId = profile?.clearance_department_id || searchParams.get('dept') || '' 

  useEffect(() => { 
    const fetchDepartmentInfo = async () => {
      if (!departmentId) {
        toast({
          title: "Error",
          description: "Department ID is required. Please select a department.",
          variant: "destructive"
        })
        return
      }
      
      try {
        const { data, error } = await supabase
          .from('clearance_departments')
          .select('id, name, description, department, staff_id')
          .eq('id', departmentId)
          .single()
          
        if (error) {
          throw error
        }
        
        if (data) {
          setDepartmentInfo(data)
        }
      } catch (error) {
        console.error('Error fetching department info:', error)
        toast({
          title: "Error",
          description: "Failed to load department information.",
          variant: "destructive"
        })
      }
    }
    
    fetchDepartmentInfo()
  }, [departmentId, toast])

  useEffect(() => {
    const fetchClearances = async () => {
      if (!departmentId) return
      
      setLoading(true)
      try {
        const pendingClearances = await getDepartmentPendingClearances(departmentId)
        
        // Format the data
        const formattedSubmissions = pendingClearances.map(submission => {
          // Format student name
          const studentFirstName = submission.students?.first_name || ''
          const studentMiddleName = submission.students?.middle_name || ''
          const studentLastName = submission.students?.last_name || ''
          const studentName = `${studentFirstName} ${studentMiddleName} ${studentLastName}`.replace(/\s+/g, ' ').trim() || 'Unknown Student'
          
          return {
            id: submission.id,
            studentName: studentName,
            matricNumber: submission.students?.matric_number || '2019/1/00031CS',
            submissionDate: new Date(submission.created_at).toLocaleDateString(),
            documents: submission.documents as ClearanceDocument,
            status: submission.status,
            studentId: submission.student_id,
            departmentId: submission.department_id,
            rawData: submission
          }
        })
        
        setSubmissions(formattedSubmissions)
        setFilteredSubmissions(formattedSubmissions)
      } catch (error) {
        console.error('Error fetching clearances:', error)
        toast({
          title: "Error",
          description: "Failed to load clearance submissions. Please try again.",
          variant: "destructive"
        })
      } finally {
        setLoading(false)
      }
    }
    
    fetchClearances()
  }, [departmentId, toast])
  
  // Filter submissions when search query changes
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredSubmissions(submissions)
      return
    }
    
    const query = searchQuery.toLowerCase()
    const filtered = submissions.filter(submission => 
      submission.studentName.toLowerCase().includes(query) ||
      submission.matricNumber.toLowerCase().includes(query)
    )
    
    setFilteredSubmissions(filtered)
  }, [searchQuery, submissions])
  
  const handleViewSubmission = (submission: any) => {
    setSelectedSubmission(submission)
    setViewModalOpen(true)
  }
  
  const handleApproveClick = (submission: any) => {
    setSelectedSubmission(submission)
    setSelectedStatus('approved')
    setFeedback('')
    setApprovalModalOpen(true)
  }
  
  const handleRejectClick = (submission: any) => {
    setSelectedSubmission(submission)
    setSelectedStatus('rejected')
    setFeedback('')
    setApprovalModalOpen(true)
  }
  
  const handleStatusUpdate = async () => {
    if (!selectedSubmission || !profile?.id) return
    
    setProcessingAction(true)

    console.log("selectedSubmission status update", selectedSubmission)
    console.log("profile status update", profile)
    
    try {
      const { data, error } = await updateClearanceStatus(
        selectedSubmission.id,
        selectedStatus,
        feedback,
        profile.id
      )
      
      if (error) {
        throw error
      }
      
      // Update local state
      setSubmissions(prev => prev.filter(s => s.id !== selectedSubmission.id))
      setFilteredSubmissions(prev => prev.filter(s => s.id !== selectedSubmission.id))
      
      toast({
        title: selectedStatus === 'approved' ? "Clearance Approved" : "Clearance Rejected",
        description: `You have ${selectedStatus} the clearance submission for ${selectedSubmission.studentName}.`,
        variant: "default"
      })
      
      setApprovalModalOpen(false)
    } catch (error) {
      console.error('Error updating clearance status:', error)
      toast({
        title: "Action Failed",
        description: "Failed to update clearance status. Please try again.",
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
  
  const renderDocumentDetails = (documents: ClearanceDocument) => {
    if (!documents) return <p>No document information available</p>
    
    // Determine which fields to show based on department
    const isDepartmentSpecific = (fieldName: string): boolean => {
      const departmentName = departmentInfo.name.toLowerCase()
      
      if (departmentName.includes('library') && ['libraryId'].includes(fieldName)) {
        return true
      }
      
      if (departmentName.includes('bursary') && ['matricNumber'].includes(fieldName)) {
        return true
      }
      
      if (departmentName.includes('computer science') && [
        'projectTopic', 'supervisorName', 'finalCGPA', 'projectRepositoryLink'
      ].includes(fieldName)) {
        return true
      }
      
      if (departmentName.includes('sport') && ['sportsIdNumber', 'teamMembership'].includes(fieldName)) {
        return true
      }
      
      if (departmentName.includes('student affairs') && [
        'hallOrHostel', 'roomNumber', 'propertyDamageConfirmation', 'studentIdCardReturnConfirmation'
      ].includes(fieldName)) {
        return true
      }
      
      return false
    }
    
    return (
      <div className="space-y-4">
        {documents.document && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Uploaded Document</h3>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-500" />
              <span className="text-sm text-gray-600">{documents.documentName || 'Document'}</span>
              <a 
                href={documents.document} 
                target="_blank" 
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center text-xs text-indigo-600 hover:text-indigo-800"
              >
                <Eye className="h-4 w-4 mr-1" />
                View
              </a>
              <a 
                href={documents.document} 
                download
                className="inline-flex items-center text-xs text-indigo-600 hover:text-indigo-800"
              >
                <Download className="h-4 w-4 mr-1" />
                Download
              </a>
            </div>
          </div>
        )}
        
        {/* Department-specific fields */}
        {documents.matricNumber && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Matric Number</h3>
            <p className="text-sm text-gray-600">{documents.matricNumber}</p>
          </div>
        )}
        
        {documents.libraryId && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Library ID</h3>
            <p className="text-sm text-gray-600">{documents.libraryId}</p>
          </div>
        )}
        
        {documents.projectTopic && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Project Topic</h3>
            <p className="text-sm text-gray-600">{documents.projectTopic}</p>
          </div>
        )}
        
        {documents.supervisorName && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Supervisor</h3>
            <p className="text-sm text-gray-600">{documents.supervisorName}</p>
          </div>
        )}
        
        {documents.finalCGPA && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Final CGPA</h3>
            <p className="text-sm text-gray-600">{documents.finalCGPA}</p>
          </div>
        )}
        
        {documents.projectRepositoryLink && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Project Repository</h3>
            <a 
              href={documents.projectRepositoryLink} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm text-indigo-600 hover:text-indigo-800"
            >
              {documents.projectRepositoryLink}
            </a>
          </div>
        )}
        
        {documents.sportsIdNumber && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Sports ID</h3>
            <p className="text-sm text-gray-600">{documents.sportsIdNumber}</p>
          </div>
        )}
        
        {documents.teamMembership && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Team Membership</h3>
            <p className="text-sm text-gray-600">{documents.teamMembership}</p>
          </div>
        )}
        
        {documents.hallOrHostel && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Hall/Hostel</h3>
            <p className="text-sm text-gray-600">{documents.hallOrHostel}</p>
          </div>
        )}
        
        {documents.roomNumber && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Room Number</h3>
            <p className="text-sm text-gray-600">{documents.roomNumber}</p>
          </div>
        )}
        
        {documents.propertyDamageConfirmation !== undefined && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Property Damage Confirmation</h3>
            <p className="text-sm text-gray-600">
              {documents.propertyDamageConfirmation ? 'Yes' : 'No'}
            </p>
          </div>
        )}
        
        {documents.studentIdCardReturnConfirmation !== undefined && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Student ID Card Returned</h3>
            <p className="text-sm text-gray-600">
              {documents.studentIdCardReturnConfirmation ? 'Yes' : 'No'}
            </p>
          </div>
        )}
        
        {documents.additionalInfo && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">Additional Information</h3>
            <p className="text-sm text-gray-600">{documents.additionalInfo}</p>
          </div>
        )}
      </div>
    )
  }
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-gray-600">Loading clearance submissions...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Clearance Submissions</h1>
          <p className="mt-1 text-sm text-gray-500">
            Review and approve student clearance submissions for {departmentInfo.name}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="search"
              placeholder="Search by name or matric..."
              className="pl-9 w-full sm:w-[250px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>
      
      {/* Submissions table */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        {filteredSubmissions.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px]">Student</TableHead>
                <TableHead>Matric Number</TableHead>
                <TableHead>Submission Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSubmissions.map((submission) => (
                <TableRow key={submission.id}>
                  <TableCell className="font-medium">{submission.studentName}</TableCell>
                  <TableCell>{submission.matricNumber}</TableCell>
                  <TableCell>{submission.submissionDate}</TableCell>
                  <TableCell>{getStatusBadge(submission.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewSubmission(submission)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button 
                        variant="default" 
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleApproveClick(submission)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => handleRejectClick(submission)}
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
            <h3 className="mt-2 text-lg font-medium text-gray-900">No pending submissions</h3>
            <p className="mt-1 text-sm text-gray-500">
              There are no pending clearance submissions to review at this time.
            </p>
          </div>
        )}
      </div>
      
      {/* View Submission Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Clearance Submission Details</DialogTitle>
            <DialogDescription>
              Reviewing submission from {selectedSubmission?.studentName || 'Student'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <div>
              <h3 className="text-base font-medium text-gray-900 mb-4">Student Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-500">Name</p>
                  <p className="text-base">{selectedSubmission?.studentName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Matric Number</p>
                  <p className="text-base">{selectedSubmission?.matricNumber}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Submission Date</p>
                  <p className="text-base">{selectedSubmission?.submissionDate}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <div className="mt-1">
                    {selectedSubmission && getStatusBadge(selectedSubmission.status)}
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-base font-medium text-gray-900 mb-4">Document Details</h3>
              {selectedSubmission && renderDocumentDetails(selectedSubmission.documents)}
            </div>
          </div>
          
          <DialogFooter>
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
                    handleRejectClick(selectedSubmission)
                  }}
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Reject
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    setViewModalOpen(false)
                    handleApproveClick(selectedSubmission)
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedStatus === 'approved' ? 'Approve Clearance' : 'Reject Clearance'}
            </DialogTitle>
            <DialogDescription>
              {selectedStatus === 'approved' 
                ? 'Confirm approval of this clearance submission.' 
                : 'Please provide a reason for rejection.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700">Student</p>
              <p className="text-base">{selectedSubmission?.studentName}</p>
            </div>
            
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700">Matric Number</p>
              <p className="text-base">{selectedSubmission?.matricNumber}</p>
            </div>
            
            <div>
              <label htmlFor="feedback" className="block text-sm font-medium text-gray-700 mb-1">
                {selectedStatus === 'approved' ? 'Comments (Optional)' : 'Reason for Rejection'}
              </label>
              <Textarea
                id="feedback"
                placeholder={selectedStatus === 'approved' 
                  ? "Add any comments about this clearance..." 
                  : "Please explain why this clearance is being rejected..."}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="min-h-[100px]"
                required={selectedStatus === 'rejected'}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setApprovalModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              className={selectedStatus === 'approved' ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}
              onClick={handleStatusUpdate}
              disabled={processingAction || (selectedStatus === 'rejected' && !feedback.trim())}
            >
              {processingAction && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {selectedStatus === 'approved' ? 'Approve Clearance' : 'Reject Clearance'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}