'use client'

import { useState } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { X, Upload, AlertCircle } from 'lucide-react'

interface ClearanceUploadModalProps {
  isOpen: boolean
  onClose: () => void
  department: string
  mode: 'submit' | 'resubmit' | 'edit'
  existingDocument?: string
}

export default function ClearanceUploadModal({ 
  isOpen, 
  onClose,
  department,
  mode,
  existingDocument 
}: ClearanceUploadModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [session, setSession] = useState<string>('')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleSubmit = () => {
    // Handle form submission
    console.log('Submitting:', { department, file, session })
    onClose()
  }

  const getTitle = () => {
    switch (mode) {
      case 'submit':
        return `Submit Document for ${department}`
      case 'resubmit':
        return `Resubmit Document for ${department}`
      case 'edit':
        return `Edit Document for ${department}`
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-hidden p-0 sm:rounded-lg border-0">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 bg-white flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            {getTitle()}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {mode === 'resubmit' && (
            <div className="flex items-start p-3 bg-amber-50 border border-amber-200 rounded-md">
              <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 mr-2 flex-shrink-0" />
              <p className="text-sm text-amber-800">
                Your previous submission was rejected. Please review the feedback and resubmit.
              </p>
            </div>
          )}

          {/* Document Selection */}
          <div className="space-y-5">
            {/* Current Session */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">Session</label>
              <Select value={session} onValueChange={setSession}>
                <SelectTrigger className="h-10 w-full">
                  <SelectValue placeholder="Select Academic Session" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024/2025">2024/2025</SelectItem>
                  <SelectItem value="2023/2024">2023/2024</SelectItem>
                  <SelectItem value="2022/2023">2022/2023</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* File Upload */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">Upload Document</label>
              <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center">
                {file ? (
                  <div className="flex flex-col items-center">
                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                    <button 
                      onClick={() => setFile(null)} 
                      className="mt-2 text-xs text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex justify-center">
                      <Upload className="h-8 w-8 text-gray-400" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-gray-500">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-400">
                        PDF, JPG, or PNG (max 5MB)
                      </p>
                    </div>
                    <input 
                      type="file" 
                      className="sr-only" 
                      id="fileUpload" 
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileChange}
                    />
                    <label 
                      htmlFor="fileUpload"
                      className="relative inline-flex items-center justify-center bg-indigo-600 text-white rounded-md px-3 py-2 text-xs font-medium hover:bg-indigo-700 transition-colors cursor-pointer"
                    >
                      Browse Files
                    </label>
                  </div>
                )}
              </div>
            </div>
          </div>

          {mode === 'edit' && existingDocument && (
            <div className="p-3 border border-gray-200 rounded-md bg-gray-50">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-gray-500">Current Document</p>
                  <p className="text-sm font-medium text-gray-900">{existingDocument}</p>
                </div>
                <button className="text-xs text-indigo-600 hover:text-indigo-800">
                  View
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
          <Button 
            variant="outline"
            onClick={onClose}
            className="px-4 py-2 h-9 text-sm font-medium"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!file || !session}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 h-9 text-sm font-medium"
          >
            {mode === 'submit' ? 'Submit' : mode === 'resubmit' ? 'Resubmit' : 'Save Changes'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}