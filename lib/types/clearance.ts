/**
 * Types for the clearance system
 */

export type ClearanceStatus = 'pending' | 'approved' | 'rejected';

export interface ClearanceDocument {
  // Common fields
  document?: string;           // Cloudinary URL
  documentName?: string;       // Original file name
  uploadedAt?: string;         // ISO timestamp
  departmentName?: string;     // Department name
  submittedAt?: string;        // ISO timestamp
  
  // Bursary Department fields
  matricNumber?: string;       // Student matric number
  
  // Library Department fields
  libraryId?: string;          // Library ID
  
  // Computer Science Department fields
  projectTopic?: string;       // Project topic
  supervisorName?: string;     // Supervisor name
  finalCGPA?: string;          // Final CGPA
  remarks?: string;            // Additional remarks
  projectRepositoryLink?: string; // GitHub repository link
  
  // Sport Department fields
  sportsIdNumber?: string;     // Sports ID number
  teamMembership?: string;     // Team membership
  
  // Generic fields
  additionalInfo?: string;     // Any additional information
  
  // Allow for additional dynamic fields
  [key: string]: any;
}

export interface ClearanceSubmission {
  id: string;
  student_id: string;
  department_id: string;
  session: string;
  documents: ClearanceDocument;
  status: ClearanceStatus;
  feedback?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClearanceDepartment {
  id: string;
  name: string;
  description: string;
  required_documents: string[];
  department: string;
  staff_id?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ClearanceStatistics {
  totalDepartments: number;
  clearedDepartments: number;
  approved: number;
  rejected: number;
  pending: number;
}

export interface ClearanceProgress {
  progress: number;
  totalDepartments: number;
  clearedDepartments: number;
  departmentStatus: Array<{
    id: string;
    name: string;
    status: ClearanceStatus | 'not_started';
    submissionId?: string;
  }>;
}