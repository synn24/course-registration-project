'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileText, X, Download, Upload } from 'lucide-react'

interface DepartmentalClearanceModalProps {
  isOpen: boolean
  onClose: () => void
  departmentName: string
  data: {
    status: string
    document?: string
    documentName?: string
    submittedOn: string
    reviewedBy: string
    feedback: string
    [key: string]: any
  }
  onReSubmit?: () => void
}

export default function DepartmentalClearanceModal({
  isOpen,
  onClose,
  departmentName,
  data,
  onReSubmit
}: DepartmentalClearanceModalProps) {
  const statusColor = 
    data.status === 'Approved' ? 'bg-green-100 text-green-800 border-green-200' :
    data.status === 'Rejected' ? 'bg-red-100 text-red-800 border-red-200' :
    data.status === 'Pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' : 
    'bg-gray-100 text-gray-800 border-gray-200';
  
  // Render different details based on department
  const renderDepartmentDetails = () => {
    switch (departmentName) {
      case 'Bursary Department':
        return (
          <>
            {data.matricNumber && (
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Matric Number</span>
                <span className="text-sm text-gray-900">{data.matricNumber}</span>
              </div>
            )}
          </>
        )
      
      case 'Library Department':
        return (
          <>
            {data.libraryId && (
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Library ID</span>
                <span className="text-sm text-gray-900">{data.libraryId}</span>
              </div>
            )}
          </>
        )
      
      case 'Computer Science Department':
        return (
          <>
            {data.projectTopic && (
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Project Topic</span>
                <span className="text-sm text-gray-900">{data.projectTopic}</span>
              </div>
            )}
            
            {data.supervisorName && (
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Supervisor</span>
                <span className="text-sm text-gray-900">{data.supervisorName}</span>
              </div>
            )}
            
            {data.finalCGPA && (
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Final CGPA</span>
                <span className="text-sm text-gray-900">{data.finalCGPA}</span>
              </div>
            )}
            
            {data.projectRepositoryLink && (
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Repository Link</span>
                <a 
                  href={data.projectRepositoryLink} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-sm text-indigo-600 hover:underline"
                >
                  {data.projectRepositoryLink}
                </a>
              </div>
            )}
            
            {data.remarks && (
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Remarks</span>
                <span className="text-sm text-gray-900">{data.remarks}</span>
              </div>
            )}
          </>
        )
      
      default:
        return (
          <>
            {data.additionalInfo && (
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Additional Info</span>
                <span className="text-sm text-gray-900">{data.additionalInfo}</span>
              </div>
            )}
          </>
        )
    }
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Clearance Details - {departmentName}</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <div className="mt-4 space-y-4">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-sm font-medium text-gray-600">Status</span>
            <Badge variant="outline" className={statusColor}>
              {data.status}
            </Badge>
          </div>
          
          {renderDepartmentDetails()}
          
          {data.document && (
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Document</span>
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-1 text-gray-500" />
                <span className="text-sm text-gray-900 mr-2">
                  {data.documentName || 'Document'}
                </span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0 text-gray-500 hover:text-indigo-600"
                  asChild
                >
                  <a href={data.document} target="_blank" rel="noopener noreferrer">
                    <Download className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </div>
          )}
          
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-sm font-medium text-gray-600">Submitted On</span>
            <span className="text-sm text-gray-900">{data.submittedOn}</span>
          </div>
          
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-sm font-medium text-gray-600">Reviewed By</span>
            <span className="text-sm text-gray-900">{data.reviewedBy}</span>
          </div>
          
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-sm font-medium text-gray-600">Feedback</span>
            <span className="text-sm text-gray-900">{data.feedback || 'No feedback provided'}</span>
          </div>
          
          <div className="flex justify-end pt-4">
            {onReSubmit && data.status === 'Rejected' && (
              <Button
                onClick={onReSubmit}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Upload className="h-4 w-4 mr-2" />
                Resubmit Clearance
              </Button>
            )}
            
            {!onReSubmit && (
              <Button
                onClick={onClose}
                variant="outline"
              >
                Close
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
} 