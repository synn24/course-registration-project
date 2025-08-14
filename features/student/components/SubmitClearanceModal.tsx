'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { AlertCircle, X, Loader2, FileText, Upload, Trash2 } from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { uploadToCloudinary, formatFileSize } from '@/lib/utils/cloudinary'
import { useToast } from '@/hooks/use-toast'

interface SubmitClearanceModalProps {
  isOpen: boolean
  onClose: () => void
  departmentName: string
  isResubmit?: boolean
  initialData?: any
  onSubmit: (data: any) => void
}

export default function SubmitClearanceModal({
  isOpen,
  onClose,
  departmentName,
  isResubmit = false,
  initialData = {},
  onSubmit
}: SubmitClearanceModalProps) {
  const { profile } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<any>({})
  const [filePreview, setFilePreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  
  // Initialize form data with initial values
  useEffect(() => {
    if (initialData) {
      setFormData(initialData)
    }
  }, [initialData])
  
  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setError(null)
      setFilePreview(null)
      setSelectedFile(null)
      setUploadProgress(0)
    }
  }, [isOpen])
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev: any) => ({ ...prev, [name]: value }))
  }
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit')
      return
    }
    
    // Check file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      setError('Only JPEG, PNG, GIF images and PDF documents are allowed')
      return
    }
    
    setSelectedFile(file)
    setError(null)
    
    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => {
        setFilePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    } else {
      // For PDFs, just show an icon
      setFilePreview(null)
    }
  }
  
  const handleRemoveFile = () => {
    setSelectedFile(null)
    setFilePreview(null)
    // Reset the file input
    const fileInput = document.getElementById('document') as HTMLInputElement
    if (fileInput) fileInput.value = ''
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!profile) {
      setError('You must be logged in to submit clearance')
      return
    }
    
    if (departmentName === 'Bursary Department' && !selectedFile) {
      setError('Please upload your payment receipt')
      return
    }
    
    setLoading(true)
    setError(null)
    
    try {
      let documentUrl = null
      let documentName = null
      
      // Upload file if selected
      if (selectedFile) {
        const folder = `clearance/${profile.id}/${departmentName.toLowerCase().replace(/\s+/g, '-')}`
        
        // Simulate upload progress
        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 90) {
              clearInterval(progressInterval)
              return prev
            }
            return prev + 10
          })
        }, 300)
        
        console.log('Uploading file to Cloudinary:', selectedFile.name);
        
        // Upload to Cloudinary
        const { url, error: uploadError } = await uploadToCloudinary(selectedFile, folder)
        
        clearInterval(progressInterval)
        setUploadProgress(100)
        
        if (uploadError) {
          console.error('Upload error details:', uploadError);
          setError(`Failed to upload file: ${uploadError.message || 'Unknown error'}. Please try again.`)
          setLoading(false)
          return
        }
        
        documentUrl = url
        documentName = selectedFile.name
        console.log('File uploaded successfully, URL:', documentUrl);
      }
      
      // Prepare submission data with Cloudinary URL
      const submissionData = {
        ...formData,
        document: documentUrl,       // Store the Cloudinary URL
        documentName: documentName,  // Store the original filename
        uploadedAt: new Date().toISOString()
      }
      
      console.log('Submitting clearance with data:', submissionData);
      
      // Call the onSubmit callback with the data
      onSubmit(submissionData)
      
      // Show success message
      toast({
        title: isResubmit ? "Clearance Resubmitted" : "Clearance Submitted",
        description: `Your clearance for ${departmentName} has been ${isResubmit ? 'resubmitted' : 'submitted'} successfully.`,
        variant: "default",
      })
      
      // Close the modal
      onClose()
    } catch (err) {
      console.error('Error submitting clearance:', err)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  
  // Render different form fields based on department
  const renderDepartmentFields = () => {
    switch (departmentName) {
      case 'Bursary Department':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="matricNumber">Matric Number</Label>
              <Input
                id="matricNumber"
                name="matricNumber"
                value={profile?.matric_number || ''}
                disabled
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="document">
                Payment Receipt <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500 mb-2">
                Please upload your payment receipt. If you have multiple receipts, compile them into a single PDF file.
              </p>
              
              {!selectedFile ? (
                <div className="mt-1">
                  <div className="flex items-center justify-center w-full">
                    <label
                      htmlFor="document"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-500" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PDF, PNG, JPG or GIF (max. 5MB)</p>
                      </div>
                      <input
                        id="document"
                        name="document"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.gif"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="mt-2 flex items-center justify-between p-3 border border-gray-200 rounded-md bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-md">
                      {filePreview ? (
                        <img src={filePreview} alt="Preview" className="h-10 w-10 object-cover rounded" />
                      ) : (
                        <FileText className="h-10 w-10 text-indigo-500" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveFile}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )
      
      case 'Library Department':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="libraryId">Library ID</Label>
              <Input
                id="libraryId"
                name="libraryId"
                value={formData.libraryId || ''}
                onChange={handleInputChange}
                placeholder="Enter your library ID"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="document">
                Library Clearance Form <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500 mb-2">
                Please upload your library clearance form.
              </p>
              
              {!selectedFile ? (
                <div className="mt-1">
                  <div className="flex items-center justify-center w-full">
                    <label
                      htmlFor="document"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-500" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PDF, PNG, JPG or GIF (max. 5MB)</p>
                      </div>
                      <input
                        id="document"
                        name="document"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.gif"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="mt-2 flex items-center justify-between p-3 border border-gray-200 rounded-md bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-md">
                      {filePreview ? (
                        <img src={filePreview} alt="Preview" className="h-10 w-10 object-cover rounded" />
                      ) : (
                        <FileText className="h-10 w-10 text-indigo-500" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveFile}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )
      
      case 'Computer Science Department':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="projectTopic">Project Topic</Label>
              <Input
                id="projectTopic"
                name="projectTopic"
                value={formData.projectTopic || ''}
                onChange={handleInputChange}
                placeholder="Enter your project topic"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="supervisorName">Supervisor Name</Label>
              <Input
                id="supervisorName"
                name="supervisorName"
                value={formData.supervisorName || ''}
                onChange={handleInputChange}
                placeholder="Enter your supervisor's name"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="finalCGPA">Final CGPA</Label>
              <Input
                id="finalCGPA"
                name="finalCGPA"
                value={formData.finalCGPA || ''}
                onChange={handleInputChange}
                placeholder="Enter your final CGPA"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="projectRepositoryLink">Project Repository Link (Optional)</Label>
              <Input
                id="projectRepositoryLink"
                name="projectRepositoryLink"
                value={formData.projectRepositoryLink || ''}
                onChange={handleInputChange}
                placeholder="https://github.com/username/project"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="remarks">Remarks (Optional)</Label>
              <Textarea
                id="remarks"
                name="remarks"
                value={formData.remarks || ''}
                onChange={handleInputChange}
                placeholder="Any additional information"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="document">
                Final Project Document <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500 mb-2">
                Please upload your final project document in PDF format.
              </p>
              
              {!selectedFile ? (
                <div className="mt-1">
                  <div className="flex items-center justify-center w-full">
                    <label
                      htmlFor="document"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-500" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PDF format only (max. 5MB)</p>
                      </div>
                      <input
                        id="document"
                        name="document"
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="mt-2 flex items-center justify-between p-3 border border-gray-200 rounded-md bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-md">
                      {filePreview ? (
                        <img src={filePreview} alt="Preview" className="h-10 w-10 object-cover rounded" />
                      ) : (
                        <FileText className="h-10 w-10 text-indigo-500" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveFile}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )
      
      case 'Sport Department':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="sportsIdNumber">Sports ID Number</Label>
              <Input
                id="sportsIdNumber"
                name="sportsIdNumber"
                value={formData.sportsIdNumber || ''}
                onChange={handleInputChange}
                placeholder="Enter your sports ID number"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="teamMembership">Team Membership (Optional)</Label>
              <Input
                id="teamMembership"
                name="teamMembership"
                value={formData.teamMembership || ''}
                onChange={handleInputChange}
                placeholder="Enter team membership if applicable"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="document">
                Sports ID Card <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500 mb-2">
                Please upload a clear image of your sports ID card.
              </p>
              
              {!selectedFile ? (
                <div className="mt-1">
                  <div className="flex items-center justify-center w-full">
                    <label
                      htmlFor="document"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-500" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PDF, PNG, JPG or GIF (max. 5MB)</p>
                      </div>
                      <input
                        id="document"
                        name="document"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.gif"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="mt-2 flex items-center justify-between p-3 border border-gray-200 rounded-md bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-md">
                      {filePreview ? (
                        <img src={filePreview} alt="Preview" className="h-10 w-10 object-cover rounded" />
                      ) : (
                        <FileText className="h-10 w-10 text-indigo-500" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveFile}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )
        
      case 'Student Affairs Department':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="studentId">Student ID Number</Label>
              <Input
                id="studentId"
                name="studentId"
                value={profile?.matric_number || ''}
                disabled
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="document">
                Student Affairs Clearance Form <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500 mb-2">
                Please upload your completed student affairs clearance form.
              </p>
              
              {!selectedFile ? (
                <div className="mt-1">
                  <div className="flex items-center justify-center w-full">
                    <label
                      htmlFor="document"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-500" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PDF, PNG, JPG or GIF (max. 5MB)</p>
                      </div>
                      <input
                        id="document"
                        name="document"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.gif"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="mt-2 flex items-center justify-between p-3 border border-gray-200 rounded-md bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-md">
                      {filePreview ? (
                        <img src={filePreview} alt="Preview" className="h-10 w-10 object-cover rounded" />
                      ) : (
                        <FileText className="h-10 w-10 text-indigo-500" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveFile}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )
      
      default:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="document">
                Upload Document <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500 mb-2">
                Please upload the required document for this department.
              </p>
              
              {!selectedFile ? (
                <div className="mt-1">
                  <div className="flex items-center justify-center w-full">
                    <label
                      htmlFor="document"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-500" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PDF, PNG, JPG or GIF (max. 5MB)</p>
                      </div>
                      <input
                        id="document"
                        name="document"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.gif"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="mt-2 flex items-center justify-between p-3 border border-gray-200 rounded-md bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-md">
                      {filePreview ? (
                        <img src={filePreview} alt="Preview" className="h-10 w-10 object-cover rounded" />
                      ) : (
                        <FileText className="h-10 w-10 text-indigo-500" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveFile}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            
            <div>
              <Label htmlFor="additionalInfo">Additional Information (Optional)</Label>
              <Textarea
                id="additionalInfo"
                name="additionalInfo"
                value={formData.additionalInfo || ''}
                onChange={handleInputChange}
                placeholder="Any additional information"
                className="mt-1"
              />
            </div>
          </div>
        )
    }
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{isResubmit ? 'Resubmit' : 'Submit'} Clearance - {departmentName}</span>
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
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-start">
              <AlertCircle className="h-5 w-5 mr-2 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          
          {renderDepartmentFields()}
          
          <div className="flex justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="mr-2"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {uploadProgress < 100 ? `Uploading (${uploadProgress}%)` : 'Submitting...'}
                </>
              ) : (
                isResubmit ? 'Resubmit Clearance' : 'Submit Clearance'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
} 