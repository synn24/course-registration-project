'use client'

import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { X, Download, Check, X as XIcon, Clock, ExternalLink } from 'lucide-react'

interface ClearanceStatusProps {
  isOpen: boolean
  onClose: () => void
  department: string
  status: 'Approved' | 'Rejected' | 'Pending' | '---'
  document: string
  submittedOn: string
  reviewedBy: string
  feedback: string
}

export default function ClearanceStatus({ 
  isOpen, 
  onClose,
  department,
  status,
  document,
  submittedOn,
  reviewedBy,
  feedback
}: ClearanceStatusProps) {
  const getStatusIcon = () => {
    switch (status) {
      case 'Approved':
        return <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
          <Check className="h-5 w-5 text-green-600" />
        </div>
      case 'Rejected':
        return <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
          <XIcon className="h-5 w-5 text-red-600" />
        </div>
      case 'Pending':
        return <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
          <Clock className="h-5 w-5 text-yellow-600" />
        </div>
      default:
        return null
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800'
      case 'Rejected':
        return 'bg-red-100 text-red-800'
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden p-0 mx-64 sm:rounded-lg border-0">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 bg-white flex items-center justify-around">
          <h2 className="text-lg font-semibold text-gray-900">
            {department} Clearance Status
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Status Icon */}
          <div className="flex flex-col items-center justify-center space-y-3">
            {getStatusIcon()}
            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusColor()}`}>
              {status}
            </span>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-sm border-b border-gray-100 pb-3">
              <div className="text-gray-600">Document:</div>
              <div className="col-span-2 flex items-center justify-between">
                <span className="text-gray-900">{document || '---'}</span>
                {document && document !== '---' && (
                  <button className="text-indigo-600 hover:text-indigo-800">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-sm border-b border-gray-100 pb-3">
              <div className="text-gray-600">Submitted:</div>
              <div className="col-span-2 text-gray-900">
                {submittedOn || '---'}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-sm border-b border-gray-100 pb-3">
              <div className="text-gray-600">Reviewed By:</div>
              <div className="col-span-2 text-gray-900">
                {reviewedBy || '---'}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-sm">
              <div className="text-gray-600">Feedback:</div>
              <div className="col-span-2 text-gray-900">
                {feedback || '---'}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-200 bg-gray-50 flex justify-between gap-2">
          <Button 
            variant="outline"
            onClick={onClose}
            className="px-4 py-2 h-9 text-sm font-medium"
          >
            Close
          </Button>
          
          {status === 'Approved' && (
            <Button 
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 h-9 text-sm font-medium"
            >
              <Download className="h-4 w-4 mr-1" />
              Download Certificate
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}