'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BookOpen, Building2, GraduationCap, ActivitySquare, Eye, Upload, AlertCircle, Pencil, Check, CheckCircle, X, Clock } from 'lucide-react'

interface Department {
  id: string
  name: string
  icon: React.ReactNode
  status: 'Approved' | 'Rejected' | 'Pending' | '---'
  document: string
  submittedOn: string
  reviewedBy: string
  feedback: string
}

export default function ClearanceForm() {
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null)
  const [modalType, setModalType] = useState<'status' | 'upload'>('status')

  // Sample data - this would come from API or state
  const departments: Department[] = [
    {
      id: 'library',
      name: 'Library Department',
      icon: <BookOpen className="w-4 h-4" />,
      status: '---',
      document: '---',
      submittedOn: '---',
      reviewedBy: '---',
      feedback: 'Nill'
    },
    {
      id: 'bursary',
      name: 'Bursary Department',
      icon: <Building2 className="w-4 h-4" />,
      status: 'Rejected',
      document: 'school_fees_receipt2025.pdf',
      submittedOn: 'July 27, 2025',
      reviewedBy: 'Mrs. Chinwe N.',
      feedback: "Receipt doesn't show transaction ID."
    },
    {
      id: 'sports',
      name: 'Sport Department',
      icon: <ActivitySquare className="w-4 h-4" />,
      status: 'Pending',
      document: 'Sportid.jpeg',
      submittedOn: 'July 27, 2025',
      reviewedBy: 'Not Yet',
      feedback: 'Nill'
    },
    {
      id: 'computer-science',
      name: 'Computer Science Department',
      icon: <GraduationCap className="w-4 h-4" />,
      status: 'Approved',
      document: 'final_project.pdf',
      submittedOn: 'July 27, 2025',
      reviewedBy: 'Dr. (Mrs.) A.O. Balogun',
      feedback: 'Project verified and approved.'
    }
  ]

  const openStatusModal = (department: Department) => {
    setSelectedDepartment(department)
    setModalType('status')
  }

  const openUploadModal = (department: Department, mode: 'submit' | 'resubmit' | 'edit') => {
    setSelectedDepartment(department)
    setModalType('upload')
  }

  const closeModal = () => {
    setSelectedDepartment(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800'
      case 'Rejected':
        return 'bg-red-100 text-red-800'
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return ''
    }
  }

  const getActionButtons = (department: Department) => {
    switch (department.status) {
      case '---':
        return (
          <Button 
            onClick={() => openUploadModal(department, 'submit')}
            className="flex justify-center items-center gap-2 bg-white text-indigo-600 border border-indigo-200 rounded-md px-3 py-2 text-sm font-medium hover:bg-indigo-50 transition-colors w-full"
          >
            Submit Details
            <Upload className="w-4 h-4" />
          </Button>
        )
      case 'Rejected':
        return (
          <div className="flex gap-2 max-w-2xl">
            <Button 
              onClick={() => openStatusModal(department)}
              className="flex-1 flex justify-center items-center gap-2 bg-white text-indigo-600 border border-indigo-200 rounded-md px-3 py-2 text-sm font-medium hover:bg-indigo-50 transition-colors"
            >
              View Details
              <Eye className="w-4 h-4" />
            </Button>
            <Button 
              onClick={() => openUploadModal(department, 'resubmit')}
              className="flex-1 flex justify-center items-center gap-2 bg-indigo-600 text-white rounded-md px-3 py-2 text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Re-Submit
              <Upload className="w-4 h-4" />
            </Button>
          </div>
        )
      case 'Pending':
        return (
          <div className="flex gap-2 max-w-2xl">
            <Button 
              onClick={() => openStatusModal(department)}
              className="flex-1 flex justify-center items-center gap-2 bg-white text-indigo-600 border border-indigo-200 rounded-md px-3 py-2 text-sm font-medium hover:bg-indigo-50 transition-colors"
            >
              View Details
              <Eye className="w-4 h-4" />
            </Button>
            <Button 
              onClick={() => openUploadModal(department, 'edit')}
              className="flex-1 flex justify-center items-center gap-2 bg-indigo-600 text-white rounded-md px-3 py-2 text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Edit
              <Pencil className="w-4 h-4" />
            </Button>
          </div>
        )
      case 'Approved':
        return (
          <Button 
            onClick={() => openStatusModal(department)}
            className="flex justify-center items-center gap-2 bg-white text-indigo-600 border border-indigo-200 rounded-md px-3 py-2 text-sm font-medium hover:bg-indigo-50 transition-colors w-full"
          >
            View Details
            <Eye className="w-4 h-4" />
          </Button>
        )
    }
  }

  const getCompletionStatus = () => {
    const total = departments.length
    const completed = departments.filter(d => d.status === 'Approved').length
    const pending = departments.filter(d => d.status === 'Pending').length
    const rejected = departments.filter(d => d.status === 'Rejected').length

    return {
      total,
      completed,
      pending,
      rejected,
      percentage: Math.round((completed / total) * 100)
    }
  }

  const stats = getCompletionStatus()

  return (
    <div className="w-full max-w-none pr-0">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">My Clearance</h1>
        </div>

        {/* Progress Stats */}
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Track your final year clearance progress across all departments
          </p>
          <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-500 rounded-full transition-all duration-300" 
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
          <div className="flex justify-end">
            <span className="text-sm text-gray-700 font-medium">
              {stats.completed} of {stats.total} Cleared
            </span>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="border border-gray-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-medium text-gray-700">Approved</h3>
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-medium text-gray-700">Rejected</h3>
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                  <X className="h-4 w-4 text-red-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-medium text-gray-700">Pending</h3>
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                  <Clock className="h-4 w-4 text-indigo-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
            </CardContent>
          </Card>
        </div>

        {/* Department Cards */}
        <div className="grid grid-cols-2 gap-6">
          {departments.map((dept) => (
            <Card key={dept.id} className="border border-gray-200 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 flex items-center justify-center bg-indigo-100 rounded-lg text-indigo-600 mr-3">
                    {dept.icon}
                  </div>
                  <h3 className="text-base font-semibold text-gray-900">{dept.name}</h3>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Status</span>
                    {dept.status !== '---' ? (
                      <span className={`text-xs font-medium rounded-full px-2.5 py-1 ${getStatusColor(dept.status)}`}>
                        {dept.status}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-500">---</span>
                    )}
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Document</span>
                    <span className="text-sm text-gray-900 text-right max-w-[180px] truncate">
                      {dept.document}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Submitted On:</span>
                    <span className="text-sm text-gray-900">{dept.submittedOn}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Reviewed by</span>
                    <span className="text-sm text-gray-900 text-right max-w-[180px] truncate">
                      {dept.reviewedBy}
                    </span>
                  </div>

                  <div className="flex justify-between items-start">
                    <span className="text-sm text-gray-600">Feedback</span>
                    <span className="text-sm text-gray-900 text-right max-w-[180px] leading-relaxed">
                      {dept.feedback}
                    </span>
                  </div>
                </div>

                <div className="mt-5">
                  {getActionButtons(dept)}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}