'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Printer, ArrowLeft, CheckCircle, AlertCircle, Lock } from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'
import { getStudentClearanceSubmissions } from '@/lib/supabase/database'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'

export default function ClearancePrintPage() {
  const router = useRouter()
  const { profile, loading: authLoading } = useAuth() // Type assertion to bypass TS error
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [studentData, setStudentData] = useState({
    name: "",
    matric: "",
    level: "",
    department: "",
    faculty: "",
    session: "2023/2024",
    graduationSession: "2023/2024",
    projectTopic: "",
    supervisor: "",
    cgpa: "",
    clearanceStatus: "Not Ready", // "Ready" or "Not Ready"
    clearanceDate: "",
  })
  const [departmentClearances, setDepartmentClearances] = useState<any[]>([])
  const [isAllApproved, setIsAllApproved] = useState(false)
  
  useEffect(() => {
    // Wait for auth to finish loading before doing anything
    if (authLoading) {
      console.log('Auth still loading...');
      return;
    }
    
    // If auth has finished loading and there's no profile, show error
    if (!authLoading && !profile) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to view this page.",
        variant: "destructive"
      });
      console.log('No profile found after auth loaded, showing error');
      setLoading(false);
      return;
    }
    
    // Only proceed if we have a profile
    if (profile?.id) {
      console.log('Profile loaded, fetching data...');
      fetchClearanceData(profile.id);
    }
  }, [profile, authLoading]);
  
  // Separate function to fetch clearance data
  const fetchClearanceData = async (profileId: string) => {
    setLoading(true);
    
    try {
      console.log('Fetching data for profile:', profileId);
      
      // Fetch student profile data
      const { data: userData, error: userError } = await supabase
        .from('profiles')
        .select(`
          *,
          departments:department_id(name, faculty)
        `)
        .eq('id', profileId)
        .single();
      
      if (userError) {
        console.error('Error fetching user data:', userError);
        toast({
          title: "Data Error",
          description: "Failed to load your profile data.",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }
      
      console.log('User data fetched successfully:', userData);
      
      // Fetch clearance submissions
      const currentSession = "2024/2025"; // You might want to make this dynamic
      const { data: submissionsData, error: submissionsError } = await getStudentClearanceSubmissions(
        profileId
      );
      
      if (submissionsError) {
        console.error('Error fetching clearance submissions:', submissionsError);
        toast({
          title: "Data Error",
          description: "Failed to load your clearance data.",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }
      
      console.log('Submissions data fetched successfully:', submissionsData);
      
      // Format student data
      setStudentData({
        name: `${userData.first_name || ''} ${userData.last_name || ''}`.trim(),
        matric: userData.matric_number || '',
        level: userData.level ? `${userData.level}L` : 'N/A',
        department: userData.departments?.name || 'N/A',
        faculty: userData.departments?.faculty || 'N/A',
        session: currentSession,
        graduationSession: currentSession,
        projectTopic: userData.project_topic || "N/A",
        supervisor: userData.supervisor || "N/A",
        cgpa: userData.cgpa || 'N/A',
        clearanceStatus: "Not Ready", // Will be updated below
        clearanceDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      });
      
      // Format clearance data
      if (submissionsData) {
        const formattedClearances = submissionsData.map(submission => {
          // Extract document name from the documents object
          const documentName = submission.documents?.documentName || 
                             submission.documents?.document?.split('/').pop() || 
                             'Document';
          
          return {
            department: submission.department?.name || 'Unknown Department',
            status: submission.status.charAt(0).toUpperCase() + submission.status.slice(1),
            documentName: documentName,
            submittedOn: new Date(submission.created_at).toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            }),
            reviewedBy: submission.reviewer ? 
              `${submission.reviewer.first_name} ${submission.reviewer.last_name}` : 
              (submission.status === 'pending' ? 'Not Yet' : 'Unknown'),
            feedback: submission.feedback || 'Nill'
          };
        });
        
        setDepartmentClearances(formattedClearances);
        
        // Check if all clearances are approved
        const allApproved = formattedClearances.length > 0 && 
                          formattedClearances.every(clearance => clearance.status === 'Approved');
        
        setIsAllApproved(allApproved);
        
        if (allApproved) {
          setStudentData(prev => ({
            ...prev,
            clearanceStatus: "Ready"
          }));
        }
      }
    } catch (err) {
      console.error('Error fetching clearance data:', err);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Automatically trigger print dialog when component mounts and data is loaded (only if all approved)
  useEffect(() => {
    if (!loading && isAllApproved) {
      // Small delay to ensure page is fully rendered
      const timer = setTimeout(() => {
        window.print();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [loading, isAllApproved]);
  
  const handlePrintClick = () => {
    if (!isAllApproved) {
      toast({
        title: "Clearance Not Ready",
        description: "You cannot print your clearance form until all departments have approved your submissions.",
        variant: "destructive"
      });
      return;
    }
    window.print();
  };
  
  const getStatusIcon = (status: string) => {
    if (status === "Approved") {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    } else if (status === "Rejected") {
      return <AlertCircle className="h-4 w-4 text-red-600" />;
    } else {
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-yellow-600">
          <g>
            <path d="M12 8V12L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          </g>
        </svg>
      );
    }
  };
  
  const getStatusColor = (status: string) => {
    if (status === "Approved") {
      return "bg-green-100 text-green-800";
    } else if (status === "Rejected") {
      return "bg-red-100 text-red-800";
    } else {
      return "bg-yellow-100 text-yellow-800";
    }
  };

  // Show loading state while auth is loading
  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        <p className="mt-4 text-gray-600">Verifying your account...</p>
        <p className="mt-2 text-sm text-gray-500">Please wait while we authenticate your session.</p>
      </div>
    );
  }
  
  // Show error if not authenticated
  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-white">
        <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-md mb-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="h-6 w-6" />
            <h3 className="text-lg font-semibold">Authentication Required</h3>
          </div>
          <p className="mb-4">
            You need to be logged in to access this page.
          </p>
          <Button 
            onClick={() => router.push('/auth/login')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }
  
  // Show loading state while data is loading
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        <p className="mt-4 text-gray-600">Loading your clearance data...</p>
        <p className="mt-2 text-sm text-gray-500">This may take a few moments.</p>
      </div>
    );
  }

  // Main content - always shown when authenticated and data is loaded
  return (
    <>
      {/* Navigation bar - only visible on screen, hidden when printing */}
      <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between print:hidden">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => router.back()}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        
        {/* Print button - disabled when not all approved */}
        <div className="flex items-center gap-3">
          {!isAllApproved && (
            <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-1 rounded-md text-sm">
              <Lock className="h-4 w-4" />
              <span>Clearance not ready for printing</span>
            </div>
          )}
          
          <Button 
            onClick={handlePrintClick}
            disabled={!isAllApproved}
            className={`flex items-center gap-2 ${
              isAllApproved 
                ? 'bg-indigo-600 hover:bg-indigo-700' 
                : 'bg-gray-400 cursor-not-allowed hover:bg-gray-400'
            }`}
          >
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      {/* Alert banner when clearance is not ready - only visible on screen */}
      {!isAllApproved && (
        <div className="bg-amber-50 border-l-4 border-amber-400 p-4 print:hidden">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-amber-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-amber-700">
                <strong>Notice:</strong> Your clearance is not ready for printing. All departments must approve your submissions before you can print this form.
              </p>
            </div>
          </div>
        </div>
      )}
    
      {/* Print content */}
      <div className="max-w-4xl mx-auto p-8 bg-white print:p-6">
        {/* Institution header */}
        <div className="text-center mb-6 pb-4 border-b border-gray-300">
          <div className="flex justify-center items-center gap-4">
            <div className="relative w-16 h-16">
              <Image 
                src="/futminna.png" 
                alt="FUTMINNA Logo" 
                fill
                style={{ objectFit: 'contain' }} 
                priority
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">FEDERAL UNIVERSITY OF TECHNOLOGY, MINNA</h1>
              <h2 className="text-base font-semibold text-gray-700">{studentData.faculty}</h2>
              <h3 className="text-sm font-medium text-gray-600">{studentData.department}</h3>
            </div>
          </div>
          <h4 className="mt-4 text-lg font-bold uppercase text-gray-900">Final Year Clearance Form</h4>
          <p className="text-sm text-gray-600">{studentData.graduationSession} Academic Session</p>
        </div>

        {/* Clearance status banner */}
        <div className={`mb-6 p-3 border rounded-md flex items-center justify-center gap-2 ${
          studentData.clearanceStatus === "Ready" 
            ? "bg-green-50 border-green-200 text-green-800" 
            : "bg-red-50 border-red-200 text-red-800"
        }`}>
          {studentData.clearanceStatus === "Ready" ? (
            <CheckCircle className="h-5 w-5" />
          ) : (
            <AlertCircle className="h-5 w-5" />
          )}
          <span className="font-medium">
            Clearance Status: {studentData.clearanceStatus}
          </span>
        </div>

        {/* Student information */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="space-y-2">
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Student Name:</p>
              <p className="text-sm text-gray-900">{studentData.name}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Matric Number:</p>
              <p className="text-sm text-gray-900">{studentData.matric}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Level:</p>
              <p className="text-sm text-gray-900">{studentData.level}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">CGPA:</p>
              <p className="text-sm text-gray-900">{studentData.cgpa}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Department:</p>
              <p className="text-sm text-gray-900">{studentData.department}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Faculty:</p>
              <p className="text-sm text-gray-900">{studentData.faculty}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Academic Session:</p>
              <p className="text-sm text-gray-900">{studentData.session}</p>
            </div>
            <div className="grid grid-cols-2">
              <p className="text-sm font-medium text-gray-700">Supervisor:</p>
              <p className="text-sm text-gray-900">{studentData.supervisor}</p>
            </div>
          </div>
        </div>

        {/* Project details */}
        <div className="mb-6 border border-gray-300 rounded-md p-4">
          <h3 className="text-base font-semibold text-gray-800 mb-2">Project Details</h3>
          <p className="text-sm text-gray-700"><span className="font-medium">Project Topic:</span> {studentData.projectTopic}</p>
        </div>

        {/* Departmental clearances */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">Departmental Clearance Status</h3>
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Department</th>
                <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-700">Status</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Document</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Reviewed By</th>
                <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">Feedback</th>
              </tr>
            </thead>
            <tbody>
              {departmentClearances.map((clearance, index) => (
                <tr key={clearance.department} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="border border-gray-300 px-4 py-2 text-sm font-medium text-gray-800">{clearance.department}</td>
                  <td className="border border-gray-300 px-4 py-2 text-center">
                    <div className="flex items-center justify-center gap-1">
                      {getStatusIcon(clearance.status)}
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusColor(clearance.status)}`}>
                        {clearance.status}
                      </span>
                    </div>
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">{clearance.documentName}</td>
                  <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">{clearance.reviewedBy}</td>
                  <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">{clearance.feedback}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Signatures section - removed HOD and Dean signatures */}
        <div className="grid grid-cols-1 gap-6 mt-12">
          <div className="mx-auto w-64">
            <div className="border-t border-gray-300 h-8"></div>
            <p className="text-sm font-medium text-gray-700 text-center">Student&apos;s Signature</p>
            <p className="text-xs text-gray-500 text-center">Date: {new Date().toLocaleDateString('en-GB')}</p>
          </div>
        </div>
        
        {/* Registry section */}
        <div className="mt-12 border border-gray-300 p-4">
          <h3 className="text-base font-semibold text-gray-800 mb-3">Registry Use Only</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-600 mb-1">Verification Status:</p>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 border border-gray-300 rounded-sm"></div>
                <span className="text-sm">Verified</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="h-4 w-4 border border-gray-300 rounded-sm"></div>
                <span className="text-sm">Not Verified</span>
              </div>
            </div>
            
            <div>
              <p className="text-xs text-gray-600 mb-1">Clearance Certificate:</p>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 border border-gray-300 rounded-sm"></div>
                <span className="text-sm">Issued</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="h-4 w-4 border border-gray-300 rounded-sm"></div>
                <span className="text-sm">Pending</span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <p className="text-xs text-gray-600">Verified by:</p>
              <div className="border-t border-gray-300 h-6 mt-4"></div>
            </div>
            <div>
              <p className="text-xs text-gray-600">Date:</p>
              <div className="border-t border-gray-300 h-6 mt-4"></div>
            </div>
          </div>
          
          <div className="mt-4">
            <p className="text-xs text-gray-600">Official Stamp:</p>
            <div className="border border-dashed border-gray-300 rounded h-24 w-48 mt-1 flex items-center justify-center">
              <span className="text-xs text-gray-400">Stamp Here</span>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="mt-8 text-center text-xs text-gray-500 print:fixed print:bottom-4 print:left-0 print:right-0">
          <p>This document is computer-generated and is valid without signature if it bears the institution&apos;s stamp.</p>
          <p className="mt-1">Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>
      
      {/* Print-specific styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 0.5cm;
          }
          
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </>
  )
}