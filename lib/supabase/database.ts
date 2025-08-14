import { supabase } from './client'
import { createServerSupabaseClient } from './server'
import { Database } from './types'
import { ClearanceStatus } from '@/lib/types/clearance';

export type Course = Database['public']['Tables']['courses']['Row']
export type CourseRegistration = Database['public']['Tables']['course_registrations']['Row']
export type ClearanceDepartment = Database['public']['Tables']['clearance_departments']['Row']
export type ClearanceSubmission = Database['public']['Tables']['clearance_submissions']['Row']

// Add a type definition for clearance documents
interface ClearanceDocument {
  document?: string;
  documentName?: string;
  uploadedAt?: string;
  libraryId?: string;
  projectTopic?: string;
  supervisorName?: string;
  finalCGPA?: string;
  remarks?: string;
  projectRepositoryLink?: string;
  sportsIdNumber?: string;
  teamMembership?: string;
  matricNumber?: string;
  additionalInfo?: string;
  [key: string]: any;
}

// Course related functions
export async function getCourses(params?: {
  department?: string
  level?: number
  semester?: number
  session?: string
}) {
  let query = supabase.from('courses').select('*')
  
  if (params?.department) {
    query = query.eq('department', params.department)
  }
  
  if (params?.level) {
    query = query.eq('level', params.level)
  }
  
  if (params?.semester) {
    query = query.eq('semester', params.semester)
  }
  
  if (params?.session) {
    query = query.eq('session', params.session)
  }
  
  const { data, error } = await query.order('course_code')
  
  if (error) {
    console.error('Error fetching courses:', error)
    return []
  }
  
  return data
}

export async function getStudentCourseRegistrations(studentId: string, params?: {
  session?: string
  semester?: number
}) {
  let query = supabase
    .from('course_registrations')
    .select(`
      *,
      courses:course_id(*)
    `)
    .eq('student_id', studentId)
  
  if (params?.session) {
    query = query.eq('session', params.session)
  }
  
  if (params?.semester) {
    query = query.eq('semester', params.semester)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching course registrations:', error)
    return []
  }
  
  return data
}

export async function registerCourse(registration: Database['public']['Tables']['course_registrations']['Insert']) {
  const { data, error } = await supabase
    .from('course_registrations')
    .insert(registration)
    .select()
    .single()
  
  if (error) {
    console.error('Error registering course:', error)
    return null
  }
  
  return data
}

// Clearance related functions
export async function getClearanceDepartments() {
  try {
    // First try to fetch from the database
    const { data, error } = await supabase
      .from('clearance_departments')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true })
    
    if (error) {
      console.error('Error fetching clearance departments:', error)
      
      // Return fallback data if database query fails
      return [
        { 
          id: 'library', 
          name: 'Library Department',
          description: 'Library clearance for final year students',
          required_documents: ['Library ID', 'Library clearance form'],
          department: 'Library',
          is_active: true
        },
        { 
          id: 'bursary', 
          name: 'Bursary Department',
          description: 'Bursary clearance for final year students',
          required_documents: ['Payment receipts'],
          department: 'Bursary',
          is_active: true
        },
        { 
          id: 'sports', 
          name: 'Sport Department',
          description: 'Sports department clearance for final year students',
          required_documents: ['Sports ID'],
          department: 'Sports',
          is_active: true
        },
        { 
          id: 'computer-science', 
          name: 'Computer Science Department',
          description: 'Departmental clearance for final year students',
          required_documents: ['Project report', 'Supervisor approval'],
          department: 'Computer Science',
          is_active: true
        },
        { 
          id: 'student-affairs', 
          name: 'Student Affairs Department',
          description: 'Student affairs clearance for final year students',
          required_documents: ['Student ID', 'Clearance form'],
          department: 'Student Affairs',
          is_active: true
        }
      ]
    }
    
    return data
  } catch (err) {
    console.error('Unexpected error fetching clearance departments:', err)
    
    // Return fallback data if anything goes wrong
    return [
      { 
        id: 'library', 
        name: 'Library Department',
        description: 'Library clearance for final year students',
        required_documents: ['Library ID', 'Library clearance form'],
        department: 'Library',
        is_active: true
      },
      { 
        id: 'bursary', 
        name: 'Bursary Department',
        description: 'Bursary clearance for final year students',
        required_documents: ['Payment receipts'],
        department: 'Bursary',
        is_active: true
      },
      { 
        id: 'sports', 
        name: 'Sport Department',
        description: 'Sports department clearance for final year students',
        required_documents: ['Sports ID'],
        department: 'Sports',
        is_active: true
      },
      { 
        id: 'computer-science', 
        name: 'Computer Science Department',
        description: 'Departmental clearance for final year students',
        required_documents: ['Project report', 'Supervisor approval'],
        department: 'Computer Science',
        is_active: true
      },
      { 
        id: 'student-affairs', 
        name: 'Student Affairs Department',
        description: 'Student affairs clearance for final year students',
        required_documents: ['Student ID', 'Clearance form'],
        department: 'Student Affairs',
        is_active: true
      }
    ]
  }
}

export async function getStudentClearanceSubmissions(studentId: string, session?: string) {
  try {
    const query = supabase
      .from('clearance_submissions')
      .select(`
        *,
        department:department_id(*),
        reviewer:reviewed_by(first_name, last_name, email)
      `)
      .eq('student_id', studentId)
    
    if (session) {
      query.eq('session', session)
    }
    
    const { data, error } = await query
    
    if (error) {
      console.error('Error fetching clearance submissions:', error)
      return { data: [], error: null } // Return empty array instead of error
    }
    
    // Process the data to ensure documents is properly typed
    const processedData = data?.map(submission => {
      return {
        ...submission,
        documents: submission.documents as ClearanceDocument
      };
    }) || [];
    
    return { data: processedData, error: null }
  } catch (err) {
    console.error('Unexpected error fetching clearance submissions:', err)
    return { data: [], error: null } // Return empty array on exception
  }
}



export async function submitClearance(submission: Database['public']['Tables']['clearance_submissions']['Insert']) {
  try {
    // Format the documents based on department
    const departmentId = submission.department_id;
    let formattedDocuments = submission.documents as ClearanceDocument;
    
    // Ensure documents is a valid object
    if (!formattedDocuments || typeof formattedDocuments !== 'object' || Array.isArray(formattedDocuments)) {
      formattedDocuments = {};
    }
    
    // Get department info to validate required fields
    const { data: departmentData } = await supabase
      .from('clearance_departments')
      .select('*')
      .eq('id', departmentId)
      .single();
    
    // Add department-specific validation here if needed
    switch (departmentData?.name) {
      case 'Bursary Department':
        // Ensure required fields for Bursary
        if (!formattedDocuments.document) {
          return { 
            data: null, 
            error: new Error('Payment receipt is required for Bursary clearance') 
          };
        }
        break;
        
      case 'Library Department':
        // Ensure required fields for Library
        if (!formattedDocuments.document || !formattedDocuments.libraryId) {
          return { 
            data: null, 
            error: new Error('Library ID and clearance form are required') 
          };
        }
        break;
        
      case 'Computer Science Department':
        // Ensure required fields for Computer Science
        if (!formattedDocuments.document || !formattedDocuments.projectTopic || !formattedDocuments.supervisorName) {
          return { 
            data: null, 
            error: new Error('Project document, topic, and supervisor name are required') 
          };
        }
        break;
        
      case 'Sport Department':
        // Ensure required fields for Sports
        if (!formattedDocuments.document || !formattedDocuments.sportsIdNumber) {
          return { 
            data: null, 
            error: new Error('Sports ID number and card image are required') 
          };
        }
        break;
    }
    
    // Add metadata to the documents object
    const enhancedDocuments: ClearanceDocument = {
      ...formattedDocuments,
      departmentName: departmentData?.name || 'Unknown Department',
      submittedAt: new Date().toISOString()
    };
    
    console.log('Submitting clearance with documents:', enhancedDocuments);
    
    // First, try to delete any existing submission for this student, department, and session
    // This is to work around the unique constraint issue
    try {
      const { error: deleteError } = await supabase
        .from('clearance_submissions')
        .delete()
        .eq('student_id', submission.student_id)
        .eq('department_id', submission.department_id)
        .eq('session', submission.session);
      
      if (deleteError) {
        console.log('No existing submission to delete or error deleting:', deleteError);
        // Continue anyway, as this might be a new submission
      } else {
        console.log('Successfully deleted existing submission');
      }
    } catch (deleteErr) {
      console.error('Error during delete operation:', deleteErr);
      // Continue anyway, as this might be a new submission
    }
    
    // Now create a new submission
    const { data, error } = await supabase
      .from('clearance_submissions')
      .insert({
        ...submission,
        documents: enhancedDocuments as any,
        status: 'pending' as ClearanceStatus,
        feedback: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select(`
        *,
        department:department_id(*)
      `);
    
    if (error) {
      console.error('Error submitting clearance:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (err) {
    console.error('Unexpected error submitting clearance:', err);
    return { data: null, error: err };
  }
}

export async function updateClearanceSubmission(
  id: string, 
  updates: Database['public']['Tables']['clearance_submissions']['Update']
) {
  try {
    // If documents is being updated, ensure it's properly typed
    if (updates.documents) {
      updates.documents = updates.documents as any;
    }
    
    const { data, error } = await supabase
      .from('clearance_submissions')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        department:department_id(*),
        reviewer:reviewed_by(first_name, last_name, email)
      `)
    
    if (error) {
      console.error('Error updating clearance submission:', error)
      return { data: null, error }
    }
    
    // Process the data to ensure documents is properly typed
    const processedData = data?.map(submission => {
      return {
        ...submission,
        documents: submission.documents as ClearanceDocument
      };
    }) || [];
    
    return { data: processedData, error: null }
  } catch (err) {
    console.error('Unexpected error updating clearance submission:', err)
    return { data: null, error: err }
  }
}

export async function updateClearanceStatus(
  submissionId: string,
  status: 'pending' | 'approved' | 'rejected',
  feedback?: string,
  reviewerId?: string
) {
  try {
    const updates: any = {
      status,
      updated_at: new Date().toISOString()
    };
    
    if (feedback !== undefined) {
      updates.feedback = feedback;
    }
    
    if (reviewerId) {
      updates.reviewed_by = reviewerId;
      updates.reviewed_at = new Date().toISOString();
    }
    
    const { data, error } = await supabase
      .from('clearance_submissions')
      .update(updates)
      .eq('id', submissionId)
      .select(`
        *,
        department:department_id(*),
        reviewer:reviewed_by(first_name, last_name, email)
      `);
    
    if (error) {
      console.error('Error updating clearance status:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (err) {
    console.error('Unexpected error updating clearance status:', err);
    return { data: null, error: err };
  }
}

export async function getClearanceStatistics(studentId: string, session: string) {
  try {
    // Get all departments
    const { data: departments } = await supabase
      .from('clearance_departments')
      .select('id')
      .eq('is_active', true)
    
    if (!departments) {
      return { 
        totalDepartments: 0,
        clearedDepartments: 0,
        approved: 0,
        rejected: 0,
        pending: 0
      }
    }
    
    // Get student submissions
    const { data: submissions } = await supabase
      .from('clearance_submissions')
      .select('*')
      .eq('student_id', studentId)
      .eq('session', session)
    
    if (!submissions) {
      return { 
        totalDepartments: departments.length,
        clearedDepartments: 0,
        approved: 0,
        rejected: 0,
        pending: 0
      }
    }
    
    // Calculate statistics
    const approved = submissions.filter(s => s.status === 'approved').length
    const rejected = submissions.filter(s => s.status === 'rejected').length
    const pending = submissions.filter(s => s.status === 'pending').length
    
    return {
      totalDepartments: departments.length,
      clearedDepartments: approved,
      approved,
      rejected,
      pending
    }
  } catch (err) {
    console.error('Error getting clearance statistics:', err)
    return { 
      totalDepartments: 0,
      clearedDepartments: 0,
      approved: 0,
      rejected: 0,
      pending: 0
    }
  }
}

export async function getStudentClearanceProgress(studentId: string, session: string) {
  try {
    // Get all departments
    const { data: departments } = await supabase
      .from('clearance_departments')
      .select('id, name')
      .eq('is_active', true);
    
    if (!departments || departments.length === 0) {
      return { 
        progress: 0,
        totalDepartments: 0,
        clearedDepartments: 0,
        departmentStatus: []
      };
    }
    
    // Get student submissions
    const { data: submissions } = await supabase
      .from('clearance_submissions')
      .select(`
        id, 
        department_id, 
        status,
        department:department_id(name)
      `)
      .eq('student_id', studentId)
      .eq('session', session);
    
    // Map department statuses
    const departmentStatus = departments.map(dept => {
      const submission = submissions?.find(s => s.department_id === dept.id);
      return {
        id: dept.id,
        name: dept.name,
        status: submission?.status || 'not_started',
        submissionId: submission?.id
      };
    });
    
    // Calculate progress
    const clearedDepartments = submissions?.filter(s => s.status === 'approved').length || 0;
    const progress = departments.length > 0 
      ? Math.round((clearedDepartments / departments.length) * 100) 
      : 0;
    
    return {
      progress,
      totalDepartments: departments.length,
      clearedDepartments,
      departmentStatus
    };
  } catch (err) {
    console.error('Error getting clearance progress:', err);
    return { 
      progress: 0,
      totalDepartments: 0,
      clearedDepartments: 0,
      departmentStatus: []
    };
  }
}

// Staff/HOD related functions
export async function getDepartmentPendingClearances(departmentId: string) {
  const { data, error } = await supabase
    .from('clearance_submissions')
    .select(`
      *,
      students:student_id(first_name, middle_name, last_name)
    `)
    .eq('department_id', departmentId)
    .eq('status', 'pending')
  
  if (error) {
    console.error('Error fetching pending clearances:', error)
    return []
  }
  
  return data
}

export async function getDepartmentClearanceHistory(departmentId: string, status?: 'approved' | 'rejected') {
  let query = supabase
    .from('clearance_submissions')
    .select(`
      *,
      students:student_id(*)
    `)
    .eq('department_id', departmentId)
    .neq('status', 'pending')
  
  if (status) {
    query = query.eq('status', status)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching clearance history:', error)
    return []
  }
  
  return data
}
export async function getHodPendingCourseRegistrations(department: string) {
  const { data, error } = await supabase
    .from('course_registrations')
    .select(`
      *,
      students:student_id(*),
      courses:course_id(*)
    `)
    .eq('status', 'pending')
    .eq('courses.department_id', department)
  
  if (error) {
    console.error('Error fetching pending course registrations:', error)
    return []
  }
  
  return data
}

// Function to get courses by department, level and session
export async function getCoursesByDepartmentLevelSession(
  departmentId: string,
  level: number | string,
  session: string
) {
  try {
    // Convert level to number if it's a string (e.g. "400" or "400L")
    const numericLevel = typeof level === 'string' 
      ? parseInt(level.replace(/\D/g, '')) 
      : level;
    
    console.log('Fetching courses with params:', {
      departmentId,
      originalLevel: level,
      numericLevel,
      session
    });
    
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('department_id', departmentId)
      .eq('level', numericLevel)
      .eq('session', session)
      .eq('is_active', true)
      .order('semester', { ascending: true })
      .order('course_code', { ascending: true });

    if (error) {
      console.error('Error fetching courses:', error);
      return { data: null, error };
    }
    
    console.log(`Found ${data.length} courses for level ${numericLevel}, session ${session}`);

    // Group courses by semester
    const firstSemester = data.filter(course => course.semester === 1);
    const secondSemester = data.filter(course => course.semester === 2);

    return { 
      data: { 
        allCourses: data,
        firstSemester, 
        secondSemester 
      }, 
      error: null 
    };
  } catch (err) {
    console.error('Unexpected error fetching courses:', err);
    return { data: null, error: err };
  }
}

// Function to register multiple courses at once
export async function registerMultipleCourses(registrations: Database['public']['Tables']['course_registrations']['Insert'][]) {
  try {
    const { data, error } = await supabase
      .from('course_registrations')
      .insert(registrations)
      .select();
    
    if (error) {
      console.error('Error registering multiple courses:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (err) {
    console.error('Unexpected error registering courses:', err);
    return { data: null, error: err };
  }
}

// Function to get student's registered courses by session
export async function getStudentRegisteredCourses(
  studentId: string,
  session: string
) {
  try {
    // First, delete any duplicate registrations to ensure clean data
    const { error: cleanupError } = await supabase.rpc('cleanup_duplicate_registrations', {
      student_id_param: studentId
    });
    
    if (cleanupError) {
      console.error('Error cleaning up duplicate registrations:', cleanupError);
      // Continue anyway, this is just a cleanup step
    }
    
    // Now fetch the registrations
    const { data, error } = await supabase
      .from('course_registrations')
      .select(`
        *,
        course:course_id(*)
      `)
      .eq('student_id', studentId)
      .eq('session', session);
    
    if (error) {
      console.error('Error fetching registered courses:', error);
      return { data: null, error };
    }
    
    // Log the raw data for debugging
    console.log(`Found ${data.length} registered courses for student ${studentId}, session ${session}`);
    
    // Explicitly check the semester value to ensure correct separation
    const firstSemester = data.filter(registration => {
      const isSemesterOne = registration.semester === 1;
      console.log(`Registration ${registration.id}: semester=${registration.semester}, isSemesterOne=${isSemesterOne}`);
      return isSemesterOne;
    });
    
    const secondSemester = data.filter(registration => {
      const isSemesterTwo = registration.semester === 2;
      console.log(`Registration ${registration.id}: semester=${registration.semester}, isSemesterTwo=${isSemesterTwo}`);
      return isSemesterTwo;
    });
    
    console.log(`Semester breakdown: first=${firstSemester.length}, second=${secondSemester.length}`);
    
    // Get the overall registration status
    let registrationStatus = 'pending';
    if (data.length > 0) {
      // If any registration is approved, consider the whole registration approved
      if (data.some(reg => reg.status === 'approved')) {
        registrationStatus = 'approved';
      } 
      // If any registration is rejected and none are approved, consider it rejected
      else if (data.some(reg => reg.status === 'rejected')) {
        registrationStatus = 'rejected';
      }
    }
    
    return {
      data: {
        allRegistrations: data,
        firstSemester,
        secondSemester,
        registrationStatus
      },
      error: null
    };
  } catch (err) {
    console.error('Unexpected error fetching registered courses:', err);
    return { data: null, error: err };
  }
}

// Function to get student's registered courses by session and semester
export async function getStudentRegisteredCoursesBySemester(
  studentId: string,
  session: string,
  semester: number
) {
  try {
    const { data, error } = await supabase
      .from('course_registrations')
      .select(`
        *,
        course:course_id(*)
      `)
      .eq('student_id', studentId)
      .eq('session', session)
      .eq('semester', semester);
    
    if (error) {
      console.error(`Error fetching semester ${semester} courses:`, error);
      return { data: null, error };
    }
    
    console.log(`Found ${data.length} courses for semester ${semester}`);
    
    return { data, error: null };
  } catch (err) {
    console.error(`Unexpected error fetching semester ${semester} courses:`, err);
    return { data: null, error: err };
  }
}

// Additional functions for HOD and Staff operations

/**
 * Get department information by ID
 */
export async function getDepartmentById(departmentId: string) {
  try {
    const { data, error } = await supabase
      .from('departments')
      .select('*')
      .eq('id', departmentId)
      .single();
    
    if (error) {
      console.error('Error fetching department:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (err) {
    console.error('Unexpected error fetching department:', err);
    return { data: null, error: err };
  }
}

/**
 * Get all departments
 */
export async function getAllDepartments() {
  try {
    const { data, error } = await supabase
      .from('departments')
      .select('*')
      .order('name', { ascending: true });
    
    if (error) {
      console.error('Error fetching departments:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (err) {
    console.error('Unexpected error fetching departments:', err);
    return { data: null, error: err };
  }
}

/**
 * Get students by department ID
 */
export async function getStudentsByDepartment(departmentId: string) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('department_id', departmentId)
      .eq('role', 'student')
      .order('full_name', { ascending: true });
    
    if (error) {
      console.error('Error fetching students:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (err) {
    console.error('Unexpected error fetching students:', err);
    return { data: null, error: err };
  }
}

/**
 * Get clearance statistics by department
 */
export async function getDepartmentClearanceStatistics(departmentId: string) {
  try {
    // Get all submissions for this department
    const { data: submissions, error: submissionsError } = await supabase
      .from('clearance_submissions')
      .select('status')
      .eq('department_id', departmentId);
    
    if (submissionsError) {
      console.error('Error fetching clearance submissions:', submissionsError);
      return {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0
      };
    }
    
    // Calculate statistics
    const total = submissions.length;
    const pending = submissions.filter(s => s.status === 'pending').length;
    const approved = submissions.filter(s => s.status === 'approved').length;
    const rejected = submissions.filter(s => s.status === 'rejected').length;
    
    return {
      total,
      pending,
      approved,
      rejected
    };
  } catch (err) {
    console.error('Error getting department clearance statistics:', err);
    return {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0
    };
  }
}

/**
 * Get course registration statistics by department
 */
export async function getDepartmentCourseStatistics(departmentId: string) {
  try {
    // Get all registrations for courses in this department
    const { data: registrations, error: registrationsError } = await supabase
      .from('course_registrations')
      .select(`
        status,
        courses:course_id(department_id)
      `)
      .eq('courses.department_id', departmentId);
    
    if (registrationsError) {
      console.error('Error fetching course registrations:', registrationsError);
      return {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0
      };
    }
    
    // Calculate statistics
    const total = registrations.length;
    const pending = registrations.filter(r => r.status === 'pending').length;
    const approved = registrations.filter(r => r.status === 'approved').length;
    const rejected = registrations.filter(r => r.status === 'rejected').length;
    
    return {
      total,
      pending,
      approved,
      rejected
    };
  } catch (err) {
    console.error('Error getting department course statistics:', err);
    return {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0
    };
  }
}

/**
 * Get recent activity for a department (both clearance and course registrations)
 */
export async function getDepartmentRecentActivity(departmentId: string, limit: number = 10) {
  try {
    // Get recent clearance submissions
    const { data: clearanceActivity, error: clearanceError } = await supabase
      .from('clearance_submissions')
      .select(`
        id,
        status,
        feedback,
        created_at,
        updated_at,
        reviewed_at,
        student:student_id(id, first_name, middle_name, last_name, matric_number),
        reviewer:reviewed_by(id, first_name, middle_name, last_name)
      `)
      .eq('department_id', departmentId)
      .order('updated_at', { ascending: false })
      .limit(limit);
    
    if (clearanceError) {
      console.error('Error fetching clearance activity:', clearanceError);
      return { data: [], error: clearanceError };
    }
    
    // Format the clearance activity
    const formattedActivity = (clearanceActivity || []).map(item => {
      const isToday = new Date(item.updated_at).toDateString() === new Date().toDateString();
      const isYesterday = new Date(item.updated_at).toDateString() === new Date(Date.now() - 86400000).toDateString();
      
      // Format student name - accessing object properties correctly
      const studentFirstName = item.student?.first_name || '';
      const studentMiddleName = item.student?.middle_name || '';
      const studentLastName = item.student?.last_name || '';
      const studentName = `${studentFirstName} ${studentMiddleName} ${studentLastName}`.replace(/\s+/g, ' ').trim() || 'Unknown Student';
      
      // Format reviewer name - accessing object properties correctly
      const reviewerFirstName = item.reviewer?.first_name || '';
      const reviewerMiddleName = item.reviewer?.middle_name || '';
      const reviewerLastName = item.reviewer?.last_name || '';
      const reviewerName = `${reviewerFirstName} ${reviewerMiddleName} ${reviewerLastName}`.replace(/\s+/g, ' ').trim() || 'System';
      
      return {
        id: `clearance-${item.id}`,
        type: 'clearance',
        studentName: studentName,
        matricNumber: item.student?.matric_number || 'N/A',
        action: item.status,
        reviewer: reviewerName,
        time: new Date(item.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: isToday ? 'Today' : isYesterday ? 'Yesterday' : new Date(item.updated_at).toLocaleDateString(),
        timestamp: new Date(item.updated_at).getTime(),
        comment: item.feedback || '',
        rawData: item
      };
    });
    
    // For HOD, also get recent course registration activity
    if (departmentId.startsWith('dept_')) {
      const { data: courseActivity, error: courseError } = await supabase
        .from('course_registrations')
        .select(`
          id,
          status,
          feedback,
          created_at,
          updated_at,
          reviewed_at,
          student:student_id(id, first_name, middle_name, last_name, matric_number),
          reviewer:reviewed_by(id, first_name, middle_name, last_name),
          courses:course_id(course_code)
        `)
        .eq('courses.department_id', departmentId)
        .order('updated_at', { ascending: false })
        .limit(limit);
      
      if (!courseError && courseActivity) {
        // Format the course activity
        const formattedCourseActivity = courseActivity.map(item => {
          const isToday = new Date(item.updated_at).toDateString() === new Date().toDateString();
          const isYesterday = new Date(item.updated_at).toDateString() === new Date(Date.now() - 86400000).toDateString();
          
          // Format student name - accessing object properties correctly
          const studentFirstName = item.student?.first_name || '';
          const studentMiddleName = item.student?.middle_name || '';
          const studentLastName = item.student?.last_name || '';
          const studentName = `${studentFirstName} ${studentMiddleName} ${studentLastName}`.replace(/\s+/g, ' ').trim() || 'Unknown Student';
          
          // Format reviewer name - accessing object properties correctly
          const reviewerFirstName = item.reviewer?.first_name || '';
          const reviewerMiddleName = item.reviewer?.middle_name || '';
          const reviewerLastName = item.reviewer?.last_name || '';
          const reviewerName = `${reviewerFirstName} ${reviewerMiddleName} ${reviewerLastName}`.replace(/\s+/g, ' ').trim() || 'System';
          
          return {
            id: `course-${item.id}`,
            type: 'course',
            studentName: studentName,
            matricNumber: item.student?.matric_number || 'N/A',
            courseCode: item.courses?.course_code || 'N/A',
            action: item.status,
            reviewer: reviewerName,
            time: new Date(item.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            date: isToday ? 'Today' : isYesterday ? 'Yesterday' : new Date(item.updated_at).toLocaleDateString(),
            timestamp: new Date(item.updated_at).getTime(),
            comment: item.feedback || '',
            rawData: item
          };
        });
        
        // Combine and sort by timestamp
        const combinedActivity = [...formattedActivity, ...formattedCourseActivity]
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, limit);
        
        return { data: combinedActivity, error: null };
      }
    }
    
    return { data: formattedActivity, error: null };
  } catch (err) {
    console.error('Error getting department recent activity:', err);
    return { data: [], error: err };
  }
}

/**
 * Update multiple course registrations at once
 */
export async function updateMultipleCourseRegistrations(
  registrationIds: string[],
  updates: {
    status: 'pending' | 'approved' | 'rejected',
    feedback?: string,
    reviewed_by?: string
  }
) {
  try {
    const { data, error } = await supabase
      .from('course_registrations')
      .update({
        status: updates.status,
        feedback: updates.feedback || null,
        reviewed_by: updates.reviewed_by || null,
        reviewed_at: new Date().toISOString()
      })
      .in('id', registrationIds)
      .select();
    
    if (error) {
      console.error('Error updating course registrations:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (err) {
    console.error('Unexpected error updating course registrations:', err);
    return { data: null, error: err };
  }
}

/**
 * Get student course registrations by department for a specific session
 */
export async function getStudentCourseRegistrationsByDepartment(
  departmentId: string,
  session: string,
  status?: 'pending' | 'approved' | 'rejected'
) {
  try {
    let query = supabase
      .from('course_registrations')
      .select(`
        *,
        student:student_id(*),
        course:course_id(*)
      `)
      .eq('course.department_id', departmentId)
      .eq('session', session);
    
    if (status) {
      query = query.eq('status', status);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching course registrations by department:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (err) {
    console.error('Unexpected error fetching course registrations by department:', err);
    return { data: null, error: err };
  }
}

// Function to update course registration status
export async function updateCourseRegistrationStatus(
  registrationIds: string[],
  status: 'approved' | 'rejected',
  feedback: string | null,
  reviewedBy: string
) {
  try {
    const { data, error } = await supabase
      .from('course_registrations')
      .update({
        status: status,
        feedback: feedback,
        approved_by: reviewedBy,
        approved_at: new Date().toISOString()
      })
      .in('id', registrationIds)
      .select();
    
    if (error) {
      console.error('Error updating course registration status:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (err) {
    console.error('Unexpected error updating course registration status:', err);
    return { data: null, error: err };
  }
}

// Function to get approved course registrations by department and level
export async function getApprovedCourseRegistrationsByDepartment(departmentId: string, level?: number) {
  try {
    let query = supabase
      .from('course_registrations')
      .select(`
        *,
        students:student_id(*),
        courses:course_id(*)
      `)
      .eq('status', 'approved')
      .eq('courses.department_id', departmentId)
    
    if (level) {
      query = query.eq('level', level)
    }
    
    const { data, error } = await query
    
    if (error) {
      console.error('Error fetching approved course registrations:', error)
      return { data: null, error }
    }
    
    return { data, error: null }
  } catch (err) {
    console.error('Unexpected error fetching approved course registrations:', err)
    return { data: null, error: err }
  }
}

// Function to get rejected course registrations by department and level
export async function getRejectedCourseRegistrationsByDepartment(departmentId: string, level?: number) {
  try {
    let query = supabase
      .from('course_registrations')
      .select(`
        *,
        students:student_id(*),
        courses:course_id(*)
      `)
      .eq('status', 'rejected')
      .eq('courses.department_id', departmentId)
    
    if (level) {
      query = query.eq('level', level)
    }
    
    const { data, error } = await query
    
    if (error) {
      console.error('Error fetching rejected course registrations:', error)
      return { data: null, error }
    }
    
    return { data, error: null }
  } catch (err) {
    console.error('Unexpected error fetching rejected course registrations:', err)
    return { data: null, error: err }
  }
}
