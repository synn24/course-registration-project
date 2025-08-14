'use client'

import { useState } from 'react'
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
import { Search, Filter, Eye, FileText, Calendar, CheckCircle, XCircle } from 'lucide-react'

interface HistoryItem {
  id: string
  student: {
    name: string
    matricNumber: string
    program: string
    level: string
  }
  document: {
    name: string
    url: string
    type: 'clearance' | 'course'
  }
  status: 'approved' | 'rejected'
  reviewedBy: string
  reviewDate: string
  comment?: string
}

export default function HistoryPage() {
  const searchParams = useSearchParams()
  const initialStatus = searchParams.get('status') || 'all'
  const initialType = searchParams.get('type') || 'all'
  
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState(initialStatus)
  const [typeFilter, setTypeFilter] = useState(initialType)
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  
  // Mock history data
  const [history, setHistory] = useState<HistoryItem[]>([
    {
      id: '1',
      student: {
        name: 'Oluwadamilare Olusakin',
        matricNumber: '2018/1/76423CS',
        program: 'Computer Science',
        level: '400L'
      },
      document: {
        name: 'final_project.pdf',
        url: '#',
        type: 'clearance'
      },
      status: 'approved',
      reviewedBy: 'Dr. Johnson Ahmed',
      reviewDate: '2023-07-27',
      comment: 'All requirements met'
    },
    {
      id: '2',
      student: {
        name: 'Aisha Mohammed',
        matricNumber: '2018/1/45789CS',
        program: 'Computer Science',
        level: '300L'
      },
      document: {
        name: 'course_registration_2023.pdf',
        url: '#',
        type: 'course'
      },
      status: 'rejected',
      reviewedBy: 'Dr. Johnson Ahmed',
      reviewDate: '2023-07-26',
      comment: 'Maximum credit units exceeded'
    },
    {
      id: '3',
      student: {
        name: 'Emmanuel Okonkwo',
        matricNumber: '2018/1/65432CS',
        program: 'Computer Science',
        level: '200L'
      },
      document: {
        name: 'course_registration_2023.pdf',
        url: '#',
        type: 'course'
      },
      status: 'approved',
      reviewedBy: 'Dr. Johnson Ahmed',
      reviewDate: '2023-07-25'
    },
    {
      id: '4',
      student: {
        name: 'Chidinma Nwankwo',
        matricNumber: '2018/1/54321CS',
        program: 'Computer Science',
        level: '400L'
      },
      document: {
        name: 'project_clearance.pdf',
        url: '#',
        type: 'clearance'
      },
      status: 'approved',
      reviewedBy: 'Dr. Johnson Ahmed',
      reviewDate: '2023-07-25'
    },
    {
      id: '5',
      student: {
        name: 'Adebayo Adeyemi',
        matricNumber: '2020/1/98765CS',
        program: 'Computer Science',
        level: '400L'
      },
      document: {
        name: 'clearance_form.pdf',
        url: '#',
        type: 'clearance'
      },
      status: 'rejected',
      reviewedBy: 'Dr. Johnson Ahmed',
      reviewDate: '2023-07-24',
      comment: 'Missing required signatures'
    }
  ])
  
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
  
  const getDocumentTypeBadge = (type: string) => {
    if (type === 'clearance') {
      return (
        <Badge variant="outline" className="bg-blue-100 text-blue-800 hover:bg-blue-200">
          Clearance
        </Badge>
      )
    } else if (type === 'course') {
      return (
        <Badge variant="outline" className="bg-purple-100 text-purple-800 hover:bg-purple-200">
          Course Registration
        </Badge>
      )
    }
    return null
  }
  
  // Filter history based on search term and filters
  const filteredHistory = history.filter(item => {
    // Filter by search term
    const matchesSearch = 
      item.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.student.matricNumber.toLowerCase().includes(searchTerm.toLowerCase())
    
    // Filter by status
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter
    
    // Filter by type
    const matchesType = typeFilter === 'all' || item.document.type === typeFilter
    
    return matchesSearch && matchesStatus && matchesType
  })

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Reviewed Requests</h1>
          <p className="mt-1 text-sm text-gray-500">
            View history of all approved and rejected requests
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
          
          <Select 
            value={typeFilter} 
            onValueChange={setTypeFilter}
          >
            <SelectTrigger className="w-[170px]">
              <SelectValue placeholder="Document Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="clearance">Clearance</SelectItem>
              <SelectItem value="course">Course Registration</SelectItem>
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
                  <TableHead>Document Type</TableHead>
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
                        {getDocumentTypeBadge(item.document.type)}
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
              <DialogTitle>Request Details</DialogTitle>
              <DialogDescription>
                Viewing details for {selectedItem.document.type === 'clearance' ? 'clearance' : 'course registration'} request
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Student Information</h3>
                <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                  <p className="font-medium text-gray-900">{selectedItem.student.name}</p>
                  <p className="text-sm text-gray-600 mt-1">Matric Number: {selectedItem.student.matricNumber}</p>
                  <p className="text-sm text-gray-600">Program: {selectedItem.student.program}</p>
                  <p className="text-sm text-gray-600">Level: {selectedItem.student.level}</p>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Document Details</h3>
                <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-900">{selectedItem.document.name}</p>
                      <p className="text-sm text-gray-600 mt-1">Type: {selectedItem.document.type === 'clearance' ? 'Final Year Clearance' : 'Course Registration'}</p>
                    </div>
                    <Button size="sm" variant="outline" className="gap-2 text-xs">
                      <Eye className="h-3 w-3" /> View
                    </Button>
                  </div>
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