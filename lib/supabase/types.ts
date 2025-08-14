export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          first_name: string
          middle_name: string
          last_name: string
          marital_status: string | null
          gender: string | null
          phone_number: string | null
          nationality: string | null
          state_of_origin: string | null
          role: 'student' | 'hod' | 'staff' | 'admin'
          matric_number: string | null
          department_id: string | null
          clearance_department_id: string | null
          level: number | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          first_name: string
          middle_name: string
          last_name: string
          role: 'student' | 'hod' | 'staff' | 'admin'
          matric_number?: string | null
          department_id?: string | null
          clearance_department_id?: string | null
          level?: number | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          first_name?: string
          last_name?: string
          role?: 'student' | 'hod' | 'staff' | 'admin'
          matric_number?: string | null
          department_id?: string | null
          clearance_department_id?: string | null
          level?: number | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      departments: {
        Row: {
          id: string
          name: string
          code: string
          faculty: string
          hod_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code: string
          faculty: string
          hod_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string
          faculty?: string
          hod_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      courses: {
        Row: {
          id: string
          course_code: string
          course_title: string
          credit_units: number
          department_id: string
          level: number
          semester: number
          session: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          course_code: string
          course_title: string
          credit_units: number
          department_id: string
          level: number
          semester: number
          session: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          course_code?: string
          course_title?: string
          credit_units?: number
          department_id?: string
          level?: number
          semester?: number
          session?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      course_registrations: {
        Row: {
          id: string
          student_id: string
          course_id: string
          session: string
          level: number
          semester: number
          status: 'pending' | 'approved' | 'rejected'
          course_type: 'C' | 'E'
          approved_by: string | null
          approved_at: string | null
          feedback: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          course_id: string
          session: string
          level: number
          semester: number
          status?: 'pending' | 'approved' | 'rejected'
          course_type?: 'C' | 'E'
          approved_by?: string | null
          approved_at?: string | null
          feedback?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          course_id?: string
          session?: string
          level?: number
          semester?: number
          status?: 'pending' | 'approved' | 'rejected'
          course_type?: 'C' | 'E'
          approved_by?: string | null
          approved_at?: string | null
          feedback?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      clearance_departments: {
        Row: {
          id: string
          name: string
          description: string
          required_documents: string[]
          department_id: string | null
          staff_id: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          required_documents: string[]
          department_id?: string | null
          staff_id?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          required_documents?: string[]
          department_id?: string | null
          staff_id?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      clearance_submissions: {
        Row: {
          id: string
          student_id: string
          department_id: string
          session: string
          documents: Json
          status: 'pending' | 'approved' | 'rejected'
          feedback: string | null
          reviewed_by: string | null
          reviewed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          department_id: string
          session: string
          documents: Json
          status?: 'pending' | 'approved' | 'rejected'
          feedback?: string | null
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          department_id?: string
          session?: string
          documents?: Json
          status?: 'pending' | 'approved' | 'rejected'
          feedback?: string | null
          reviewed_by?: string | null
          reviewed_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'student' | 'hod' | 'staff' | 'admin'
      registration_status: 'pending' | 'approved' | 'rejected'
      clearance_status: 'pending' | 'approved' | 'rejected'
    }
  }
}