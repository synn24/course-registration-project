'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Filter, Eye, FileText, Calendar, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'
import { getDepartmentClearanceHistory } from '@/lib/supabase/database'
import { ClearanceDocument } from '@/lib/types/clearance'

interface HistoryItem {
  id: string
  student: {
    name: string
    matricNumber: string
    program: string
  }
  document: {
    name: string
    url: string
  }
  status: 'approved' | 'rejected'
  reviewedBy: string
  reviewDate: string
  comment?: string
  documents?: ClearanceDocument
  rawData?: any
}

export default function StaffHistoryPage() {
  const searchParams = useSearchParams()
  const { profile } = useAuth()
  const { toast } = useToast()
  const initialStatus = searchParams.get('status') || 'all'
  const [loading, setLoading] = useState(true)
  const [departmentInfo, setDepartmentInfo] = useState({
    id: '',
    name: '',
    description: '',
    department: '',
    staff_id: '',
  })
  
  // Get department from profile or URL
  const departmentId = profile?.clearance_department_id || searchParams.get('dept') || ''
  
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState(initialStatus)
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>([])
  
  // Fetch department info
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
  
  // Fetch history data
  useEffect(() => {
    const fetchHistoryData = async () => {
      if (!departmentId) return
      
      setLoading(true)
      try {
        // Fetch approved clearances if statusFilter is 'approved' or 'all'
        let approvedClearances: any[] = []
        if (statusFilter === 'approved' || statusFilter === 'all') {
          approvedClearances = await getDepartmentClearanceHistory(departmentId, 'approved')
        }
        
        // Fetch rejected clearances if statusFilter is 'rejected' or 'all'
        let rejectedClearances: any[] = []
        if (statusFilter === 'rejected' || statusFilter === 'all') {
          rejectedClearances = await getDepartmentClearanceHistory(departmentId, 'rejected')
        }
        
        // Combine the results
        const allClearances = [...approvedClearances, ...rejectedClearances]
        
        // Format the data
        const formattedHistory = allClearances.map(submission => {
          // Format student name
          const studentFirstName = submission.students?.first_name || ''
          const studentMiddleName = submission.students?.middle_name || ''
          const studentLastName = submission.students?.last_name || ''
          const studentName = `${studentFirstName} ${studentMiddleName} ${studentLastName}`.replace(/\s+/g, ' ').trim() || 'Unknown Student'
          
          // Format reviewer name
          const reviewerFirstName = submission.reviewer?.first_name || ''
          const reviewerMiddleName = submission.reviewer?.middle_name || ''
          const reviewerLastName = submission.reviewer?.last_name || ''
          const reviewerName = `${reviewerFirstName} ${reviewerMiddleName} ${reviewerLastName}`.replace(/\s+/g, ' ').trim() || 'System'
          
          // Format document name and URL
          const documents = submission.documents as ClearanceDocument
          const documentName = documents?.documentName || documents?.document?.split('/').pop() || 'Document'
          const documentUrl = documents?.document || '#'
          
          return {
            id: submission.id,
            student: {
              name: studentName,
              matricNumber: submission.students?.matric_number || 'N/A',
              program: submission.students?.department || 'N/A'
            },
            document: {
              name: documentName,
              url: documentUrl
            },
            status: submission.status as 'approved' | 'rejected',
            reviewedBy: reviewerName,
            reviewDate: new Date(submission.reviewed_at || submission.updated_at).toLocaleDateString(),
            comment: submission.feedback || '',
            documents: documents,
            rawData: submission
          }
        })
        
        setHistory(formattedHistory)
      } catch (error) {
        console.error('Error fetching history data:', error)
        toast({
          title: "Error",
          description: "Failed to load history data. Please try again.",
          variant: "destructive"
        })
      } finally {
        setLoading(false)
      }
    }
    
    fetchHistoryData()
  }, [departmentId, statusFilter, toast])
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }
  
  const handleViewDetails = (item: HistoryItem) => {
    setSelectedItem(item)
    setDetailsOpen(true)
  }
  
  const getStatusBadge = (status: string) => {
    if (status === 'approved') {
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
          <CheckCircle className="h-3.5 w-3.5 mr-1" />
          Approved
        </Badge>
      )
    } else if (status === 'rejected') {
      return (
        <Badge variant="outline" className="bg-red-100 text-red-800 hover:bg-red-200">
          <XCircle className="h-3.5 w-3.5 mr-1" />
          Rejected
        </Badge>
      )
    }
    return null
  }
  
  // Filter history based on search term
  const filteredHistory = history.filter(item => {
    // Filter by search term
    return (
      item.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.student.matricNumber.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })
  
  // Render document details
  const renderDocumentDetails = (documents: ClearanceDocument) => {
    if (!documents) return <p>No document information available</p>
    
    return (
      <div className="space-y-4">
        {documents.document && (
          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium text-gray-900">{documents.documentName || 'Document'}</p>
            </div>
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                className="gap-2 text-xs"
                onClick={() => window.open(documents.document, '_blank')}
              >
                <Eye className="h-3 w-3" /> View
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="gap-2 text-xs"
                onClick={() => {
                  const link = document.createElement('a')
                  link.href = documents.document || '#'
                  link.download = documents.documentName || 'document'
                  link.target = '_blank'
                  document.body.appendChild(link)
                  link.click()
                  document.body.removeChild(link)
                }}
              >
                <FileText className="h-3 w-3" /> Download
              </Button>
            </div>
          </div>
        )}
        
        {/* Department-specific fields */}
        {documents.matricNumber && (
          <p className="text-sm text-gray-600">Matric Number: {documents.matricNumber}</p>
        )}
        
        {documents.libraryId && (
          <p className="text-sm text-gray-600">Library ID: {documents.libraryId}</p>
        )}
        
        {documents.projectTopic && (
          <p className="text-sm text-gray-600">Project Topic: {documents.projectTopic}</p>
        )}
        
        {documents.supervisorName && (
          <p className="text-sm text-gray-600">Supervisor: {documents.supervisorName}</p>
        )}
        
        {documents.finalCGPA && (
          <p className="text-sm text-gray-600">Final CGPA: {documents.finalCGPA}</p>
        )}
        
        {documents.projectRepositoryLink && (
          <p className="text-sm text-gray-600">
            Project Repository: 
            <a 
              href={documents.projectRepositoryLink} 
              target="_blank" 
              rel="noopener noreferrer"
              className="ml-1 text-indigo-600 hover:text-indigo-800"
            >
              {documents.projectRepositoryLink}
            </a>
          </p>
        )}
        
        {documents.sportsIdNumber && (
          <p className="text-sm text-gray-600">Sports ID: {documents.sportsIdNumber}</p>
        )}
        
        {documents.teamMembership && (
          <p className="text-sm text-gray-600">Team Membership: {documents.teamMembership}</p>
        )}
        
        {documents.additionalInfo && (
          <p className="text-sm text-gray-600">Additional Information: {documents.additionalInfo}</p>
        )}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-gray-600">Loading history data...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Reviewed Requests</h1>
          <p className="mt-1 text-sm text-gray-500">
            View history of all approved and rejected clearance requests for {departmentInfo.name}
          </p>
        </div>
      </div>
      
      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search by name or matric number..."
            value={searchTerm}
            onChange={handleSearch}
            className="pl-10"
          />
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <Select 
            value={statusFilter} 
            onValueChange={setStatusFilter}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {/* Main content */}
      <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
        {filteredHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-[250px]">Student</TableHead>
                  <TableHead>Document</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date Reviewed</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredHistory.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{item.student.name}</div>
                        <div className="text-sm text-gray-500">{item.student.matricNumber}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{item.document.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(item.status)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{item.reviewDate}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-8 px-2 text-xs"
                        onClick={() => handleViewDetails(item)}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <FileText className="h-10 w-10 text-gray-300 mx-auto" />
            <h3 className="mt-4 text-base font-medium text-gray-900">No matching records found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search or filter criteria
            </p>
          </div>
        )}
      </div>
      
      {/* Details Dialog */}
      {selectedItem && (
        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Review Details</DialogTitle>
              <DialogDescription>
                Viewing details of clearance request from {selectedItem.student.name}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Student Information</h3>
                <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                  <p className="font-medium text-gray-900">{selectedItem.student.name}</p>
                  <p className="text-sm text-gray-600 mt-1">Matric Number: {selectedItem.student.matricNumber}</p>
                  <p className="text-sm text-gray-600">Program: {selectedItem.student.program}</p>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Document Details</h3>
                <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                  {selectedItem.documents ? 
                    renderDocumentDetails(selectedItem.documents) :
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-900">{selectedItem.document.name}</p>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="gap-2 text-xs"
                        onClick={() => window.open(selectedItem.document.url, '_blank')}
                      >
                        <Eye className="h-3 w-3" /> View
                      </Button>
                    </div>
                  }
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Review Information</h3>
                <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                  <div className="flex justify-between items-center mb-2">
                    <p className="font-medium text-gray-900">Status</p>
                    {getStatusBadge(selectedItem.status)}
                  </div>
                  <p className="text-sm text-gray-600">Reviewed by: {selectedItem.reviewedBy}</p>
                  <p className="text-sm text-gray-600">Date: {selectedItem.reviewDate}</p>
                  {selectedItem.comment && (
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <p className="text-sm font-medium text-gray-700">Comments/Feedback</p>
                      <p className="text-sm text-gray-600 mt-1">{selectedItem.comment}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setDetailsOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
} 