'use client'

import { useState } from 'react'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Search, Eye, Check, X, FileText, GraduationCap } from 'lucide-react'

interface Student {
  id: string
  name: string
  matricNumber: string
  program: string
  level: string
  document: {
    name: string
    url: string
    size: string
    uploadDate: string
  }
  projectTopic: string
  supervisor: string
  status: 'pending'
}

export default function HodPendingClearancePage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [commentText, setCommentText] = useState('')
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false)
  const [actionDialogOpen, setActionDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)
  
  // Mock students data
  const [students, setStudents] = useState<Student[]>([
    {
      id: '1',
      name: 'Oluwadamilare Olusakin',
      matricNumber: '2018/1/76423CS',
      program: 'Computer Science',
      level: '400L',
      document: {
        name: 'final_project.pdf',
        url: '#',
        size: '2.4 MB',
        uploadDate: '2023-07-27'
      },
      projectTopic: 'Design & Implementation of a Web-Based System for Final Year Clearance',
      supervisor: 'Mr. Aliyu M.J',
      status: 'pending'
    },
    {
      id: '2',
      name: 'Aisha Mohammed',
      matricNumber: '2018/1/45789CS',
      program: 'Computer Science',
      level: '400L',
      document: {
        name: 'project_report_final.pdf',
        url: '#',
        size: '3.1 MB',
        uploadDate: '2023-07-26'
      },
      projectTopic: 'AI-Based Student Performance Prediction System',
      supervisor: 'Dr. (Mrs.) A.O. Balogun',
      status: 'pending'
    },
    {
      id: '3',
      name: 'Emmanuel Okonkwo',
      matricNumber: '2018/1/65432CS',
      program: 'Computer Science',
      level: '400L',
      document: {
        name: 'blockchain_thesis.pdf',
        url: '#',
        size: '4.2 MB',
        uploadDate: '2023-07-25'
      },
      projectTopic: 'Blockchain-Based Academic Certificate Verification System',
      supervisor: 'Dr. Ibrahim Mohammed',
      status: 'pending'
    },
    {
      id: '4',
      name: 'Chidinma Nwankwo',
      matricNumber: '2018/1/54321CS',
      program: 'Computer Science',
      level: '400L',
      document: {
        name: 'ml_project_doc.pdf',
        url: '#',
        size: '2.8 MB',
        uploadDate: '2023-07-25'
      },
      projectTopic: 'Machine Learning Algorithm for Crop Disease Detection',
      supervisor: 'Prof. Adegoke Johnson',
      status: 'pending'
    },
    {
      id: '5',
      name: 'Adebayo Adeyemi',
      matricNumber: '2018/1/98765CS',
      program: 'Computer Science',
      level: '400L',
      document: {
        name: 'mobile_app_project.pdf',
        url: '#',
        size: '1.9 MB',
        uploadDate: '2023-07-24'
      },
      projectTopic: 'Mobile Application for Student Attendance Tracking',
      supervisor: 'Mrs. Fatima Lawal',
      status: 'pending'
    }
  ])
  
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
    student.matricNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.projectTopic.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Pending Clearance Requests</h1>
          <p className="mt-1 text-sm text-gray-500">
            Review and approve final year project clearance submissions
          </p>
        </div>
      </div>
      
      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search by name, matric number or project topic..."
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
                  <TableHead className="w-[200px]">Student Name</TableHead>
                  <TableHead>Matric Number</TableHead>
                  <TableHead className="w-[300px]">Project Topic</TableHead>
                  <TableHead>Supervisor</TableHead>
                  <TableHead>Document</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.matricNumber}</TableCell>
                    <TableCell>
                      <div className="truncate max-w-[280px] text-sm" title={student.projectTopic}>
                        {student.projectTopic}
                      </div>
                    </TableCell>
                    <TableCell>{student.supervisor}</TableCell>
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
            <GraduationCap className="h-10 w-10 text-gray-300 mx-auto" />
            <h3 className="mt-4 text-base font-medium text-gray-900">No pending clearance requests</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm ? 'No students match your search criteria' : 'All clearance requests have been reviewed'}
            </p>
          </div>
        )}
      </div>
      
      {/* Document Preview Dialog */}
      {selectedStudent && (
        <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>Project Document Preview</DialogTitle>
              <DialogDescription>
                Reviewing {selectedStudent.document.name} submitted by {selectedStudent.name}
              </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="document">
              <TabsList>
                <TabsTrigger value="document">Document</TabsTrigger>
                <TabsTrigger value="details">Project Details</TabsTrigger>
              </TabsList>
              <TabsContent value="document">
                <div className="bg-gray-50 border border-gray-200 rounded-md h-[500px] flex items-center justify-center">
                  {/* In a real app, this would be an actual document preview */}
                  <div className="text-center p-6">
                    <FileText className="h-16 w-16 text-gray-400 mx-auto" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">Project Document Preview</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {selectedStudent.document.name}
                    </p>
                    <div className="mt-4">
                      <Button variant="outline" className="gap-2">
                        Download Document
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="details">
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-md">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-1">Student Information</h3>
                      <p className="font-medium text-gray-900">{selectedStudent.name}</p>
                      <p className="text-sm text-gray-600">Matric Number: {selectedStudent.matricNumber}</p>
                      <p className="text-sm text-gray-600">Program: {selectedStudent.program} ({selectedStudent.level})</p>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-1">Project Information</h3>
                      <p className="font-medium text-gray-900">Topic: {selectedStudent.projectTopic}</p>
                      <p className="text-sm text-gray-600">Supervisor: {selectedStudent.supervisor}</p>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-1">Document Details</h3>
                      <p className="text-sm text-gray-600">Name: {selectedStudent.document.name}</p>
                      <p className="text-sm text-gray-600">Size: {selectedStudent.document.size}</p>
                      <p className="text-sm text-gray-600">Uploaded On: {selectedStudent.document.uploadDate}</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            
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
                {actionType === 'approve' ? 'Approve Project Clearance' : 'Reject Project Clearance'}
              </DialogTitle>
              <DialogDescription>
                {actionType === 'approve' 
                  ? 'Confirm project clearance approval for this student'
                  : 'Please provide a reason for rejecting this project clearance request'}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-2">
              <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                <p className="text-sm text-gray-500">Student Information</p>
                <p className="text-base font-medium mt-1">{selectedStudent.name}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedStudent.matricNumber} | {selectedStudent.program}
                </p>
                <p className="text-sm text-gray-600 font-medium mt-1">Project Topic:</p>
                <p className="text-sm text-gray-600">{selectedStudent.projectTopic}</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="comment">
                  {actionType === 'approve' ? 'Comments (Optional)' : 'Rejection Reason'}
                </Label>
                <Textarea 
                  id="comment"
                  placeholder={actionType === 'approve' 
                    ? "Add any notes or comments (optional)"
                    : "Please explain why this project clearance is being rejected"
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