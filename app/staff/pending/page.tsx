'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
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
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Download, Eye, Search, Filter, Check, X, FileText } from 'lucide-react'

interface Student {
  id: string
  name: string
  matricNumber: string
  program: string
  document: {
    name: string
    url: string
    size: string
    uploadDate: string
  }
  status: 'pending'
}

export default function PendingRequestsPage() {
  const searchParams = useSearchParams()
  const department = searchParams.get('dept') || 'staff'
  const departmentName = getDepartmentName(department)
  
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [commentText, setCommentText] = useState('')
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false)
  const [actionDialogOpen, setActionDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)
  const [students, setStudents] = useState<Student[]>([
    {
      id: '1',
      name: 'Oluwadamilare Olusakin',
      matricNumber: '2018/1/76423CS',
      program: 'Computer Science',
      document: {
        name: 'school_fees_receipt2023.pdf',
        url: '#',
        size: '1.2 MB',
        uploadDate: '2023-07-27'
      },
      status: 'pending'
    },
    {
      id: '2',
      name: 'Aisha Mohammed',
      matricNumber: '2018/1/45789CS',
      program: 'Computer Science',
      document: {
        name: 'library_card.pdf',
        url: '#',
        size: '0.8 MB',
        uploadDate: '2023-07-26'
      },
      status: 'pending'
    },
    {
      id: '3',
      name: 'Emmanuel Okonkwo',
      matricNumber: '2018/1/65432CS',
      program: 'Computer Science',
      document: {
        name: 'clearance_form.pdf',
        url: '#',
        size: '1.5 MB',
        uploadDate: '2023-07-25'
      },
      status: 'pending'
    },
    {
      id: '4',
      name: 'Chidinma Nwankwo',
      matricNumber: '2018/1/54321CS',
      program: 'Computer Science',
      document: {
        name: 'department_clearance.pdf',
        url: '#',
        size: '1.1 MB',
        uploadDate: '2023-07-25'
      },
      status: 'pending'
    },
    {
      id: '5',
      name: 'Adebayo Adeyemi',
      matricNumber: '2018/1/98765CS',
      program: 'Computer Science',
      document: {
        name: 'fee_receipt.pdf',
        url: '#',
        size: '0.9 MB',
        uploadDate: '2023-07-24'
      },
      status: 'pending'
    }
  ])
  
  // Helper function to get department display name
  function getDepartmentName(dept: string) {
    switch (dept.toLowerCase()) {
      case 'library': return 'Library Department'
      case 'bursary': return 'Bursary Department'
      case 'security': return 'Security Department'
      case 'sport': return 'Sport Department'
      case 'student-affairs': return 'Student Affairs Department'
      case 'ict': return 'ICT Department'
      default: return 'Department Staff'
    }
  }
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }
  
  const handlePreviewDocument = (student: Student) => {
    setSelectedStudent(student)
    setPreviewDialogOpen(true)
  }
  
  const handleOpenActionDialog = (student: Student, action: 'approve' | 'reject') => {
    setSelectedStudent(student)
    setActionType(action)
    setActionDialogOpen(true)
  }
  
  const handleAction = () => {
    if (!selectedStudent || !actionType) return
    
    // In a real app, this would call an API endpoint
    console.log(`${actionType === 'approve' ? 'Approving' : 'Rejecting'} clearance for student:`, selectedStudent.id)
    console.log('Comment:', commentText)
    
    // Update local state to remove the student from the list
    setStudents(students.filter(student => student.id !== selectedStudent.id))
    
    // Reset and close dialog
    setCommentText('')
    setActionDialogOpen(false)
  }
  
  // Filter students based on search term
  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.matricNumber.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Pending Requests</h1>
          <p className="mt-1 text-sm text-gray-500">
            Review and approve student clearance submissions for {departmentName}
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
      </div>
      
      {/* Main content */}
      <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
        {filteredStudents.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-[250px]">Student Name</TableHead>
                  <TableHead>Matric Number</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Document</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.matricNumber}</TableCell>
                    <TableCell>{student.program}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{student.document.name}</span>
                        <Badge variant="outline" className="text-xs bg-gray-50">
                          {student.document.size}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-8 px-2 text-xs"
                          onClick={() => handlePreviewDocument(student)}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-8 px-2 text-xs text-green-700 border-green-200 hover:bg-green-50 hover:text-green-800"
                          onClick={() => handleOpenActionDialog(student, 'approve')}
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-8 px-2 text-xs text-red-700 border-red-200 hover:bg-red-50 hover:text-red-800"
                          onClick={() => handleOpenActionDialog(student, 'reject')}
                        >
                          <X className="h-3 w-3 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <FileText className="h-10 w-10 text-gray-300 mx-auto" />
            <h3 className="mt-4 text-base font-medium text-gray-900">No pending requests</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm ? 'No students match your search criteria' : 'All clearance requests have been reviewed'}
            </p>
          </div>
        )}
      </div>
      
      {/* Document Preview Dialog */}
      {selectedStudent && (
        <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Document Preview</DialogTitle>
              <DialogDescription>
                Viewing {selectedStudent.document.name} submitted by {selectedStudent.name}
              </DialogDescription>
            </DialogHeader>
            
            <div className="bg-gray-50 border border-gray-200 rounded-md h-[500px] flex items-center justify-center">
              {/* In a real app, this would be an actual document preview */}
              <div className="text-center p-6">
                <FileText className="h-16 w-16 text-gray-400 mx-auto" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">Document Preview</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {selectedStudent.document.name}
                </p>
                <div className="mt-4">
                  <Button variant="outline" className="gap-2">
                    <Download className="h-4 w-4" />
                    Download Document
                  </Button>
                </div>
              </div>
            </div>
            
            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setPreviewDialogOpen(false)}>
                Close
              </Button>
              <Button 
                variant="outline"
                className="gap-2 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-800"
                onClick={() => {
                  setPreviewDialogOpen(false)
                  handleOpenActionDialog(selectedStudent, 'approve')
                }}
              >
                <Check className="h-4 w-4" />
                Approve
              </Button>
              <Button 
                variant="outline"
                className="gap-2 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-800"
                onClick={() => {
                  setPreviewDialogOpen(false)
                  handleOpenActionDialog(selectedStudent, 'reject')
                }}
              >
                <X className="h-4 w-4" />
                Reject
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      
      {/* Approve/Reject Dialog */}
      {selectedStudent && (
        <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {actionType === 'approve' ? 'Approve Clearance' : 'Reject Clearance'}
              </DialogTitle>
              <DialogDescription>
                {actionType === 'approve' 
                  ? 'Confirm clearance approval for this student'
                  : 'Please provide a reason for rejecting this clearance request'}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-2">
              <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                <p className="text-sm text-gray-500">Student Information</p>
                <p className="text-base font-medium mt-1">{selectedStudent.name}</p>
                <p className="text-sm text-gray-600 mt-1">{selectedStudent.matricNumber}</p>
                <p className="text-sm text-gray-600">Document: {selectedStudent.document.name}</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="comment">
                  {actionType === 'approve' ? 'Comments (Optional)' : 'Rejection Reason'}
                </Label>
                <Textarea 
                  id="comment"
                  placeholder={actionType === 'approve' 
                    ? "Add any notes or comments (optional)"
                    : "Please explain why this clearance is being rejected"
                  }
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required={actionType === 'reject'}
                />
                {actionType === 'reject' && !commentText && (
                  <p className="text-xs text-red-600">
                    A reason is required when rejecting a clearance request
                  </p>
                )}
              </div>
            </div>
            
            <DialogFooter className="gap-2 sm:gap-0">
              <Button 
                variant="outline"
                onClick={() => setActionDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAction}
                disabled={actionType === 'reject' && !commentText}
                className={actionType === 'approve' 
                  ? "bg-green-600 hover:bg-green-700 text-white" 
                  : "bg-red-600 hover:bg-red-700 text-white"
                }
              >
                {actionType === 'approve' ? 'Approve' : 'Reject'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
} 