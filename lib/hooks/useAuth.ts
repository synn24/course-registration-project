'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { User } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client'
import { Database } from '@/lib/supabase/types'

export type Profile = Database['public']['Tables']['profiles']['Row']

// Mock data for development when Supabase is not configured
const mockProfiles: Record<string, Profile> = {
  'student@edu.ng': {
    id: 'mock-student-id',
    email: 'student@edu.ng',
    first_name: 'John',
    middle_name: 'Doe',
    last_name: 'Doe',
    role: 'student',
    matric_number: 'CSC/2020/001',
    department_id: 'mock-department-id',
    marital_status: 'Single',
    gender: 'Male',
    phone_number: '+234 801 234 5678',
    nationality: 'Nigerian',
    state_of_origin: 'Lagos',
    level: 400,
    avatar_url: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  'hod@dept.edu': {
    id: 'mock-hod-id',
    email: 'hod@dept.edu',
    first_name: 'Sarah',
    middle_name: 'Johnson',
    last_name: 'Johnson',
    role: 'hod',
    matric_number: null,
    department_id: 'mock-department-id',
    marital_status: null,
    gender: 'Female',
    phone_number: '+234 802 345 6789',
    nationality: 'Nigerian',
    state_of_origin: 'Abuja',
    level: null,
    avatar_url: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  'library@staff.edu': {
    id: 'mock-library-id',
    email: 'library@staff.edu',
    first_name: 'James',
    middle_name: 'Wilson',
    last_name: 'Wilson',
    role: 'staff',
    matric_number: null,
    department_id: 'mock-department-id',
    marital_status: null,
    gender: 'Male',
    phone_number: '+234 803 456 7890',
    nationality: 'Nigerian',
    state_of_origin: 'Kano',
    level: null,
    avatar_url: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
}

export function useAuth() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setLoading(true)
        
        // If Supabase is not configured, skip auth check
        if (!isSupabaseConfigured) {
          setLoading(false)
          return
        }
        
        // Get current session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError) {
          console.error('Session error:', sessionError)
          setLoading(false)
          return
        }
        
        if (session?.user) {
          setUser(session.user)
          
          // Fetch user profile
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()
            
          if (profileError) {
            console.error('Error fetching profile:', profileError)
          } else if (profileData) {
            setProfile(profileData)
          }
        }
      } catch (err) {
        console.error('Error initializing auth:', err)
      } finally {
        setLoading(false)
      }
    }
    
    initializeAuth()
    
    // Set up auth state change listener only if Supabase is configured
    if (isSupabaseConfigured) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          setUser(session?.user || null)
          
          if (session?.user) {
            const { data: profileData } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single()
              
            setProfile(profileData || null)
          } else {
            setProfile(null)
          }
          
          setLoading(false)
        }
      )
      
      return () => {
        subscription.unsubscribe()
      }
    }
  }, [])
  
  const login = async (email: string, password: string) => {
    setError(null)
    
    try {
      // Mock login for development
      if (!isSupabaseConfigured) {
        // Check mock credentials
        if (
          (email === 'student@edu.ng' && password === 'password') ||
          (email === 'hod@dept.edu' && password === 'password') ||
          (email === 'library@staff.edu' && password === 'password') ||
          (email === 'bursary@staff.edu' && password === 'password') ||
          (email === 'sport@staff.edu' && password === 'password')
        ) {
          // Set mock user
          const mockUser = {
            id: `mock-${email}`,
            email: email,
            aud: 'authenticated',
            role: 'authenticated',
            email_confirmed_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            app_metadata: {},
            user_metadata: {}
          } as User
          
          setUser(mockUser)
          setProfile(mockProfiles[email] || null)
          return true
        } else {
          setError('Invalid credentials')
          return false
        }
      }
      
      // Real Supabase login
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (signInError) {
        setError(signInError.message)
        return false
      }
      
      if (data?.user) {
        setUser(data.user)
        
        // Fetch user profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single()
        
        if (profileError) {
          console.error('Error fetching profile:', profileError)
          setError('Error fetching user profile')
          return false
        }
        
        setProfile(profileData)
        return true
      }
      
      return false
    } catch (err) {
      console.error('Login error:', err)
      setError('An unexpected error occurred')
      return false
    }
  }
  
  const logout = async () => {
    try {
      if (!isSupabaseConfigured) {
        // Mock logout
        setUser(null)
        setProfile(null)
        router.push('/auth/login')
        return true
      }
      
      const { error: signOutError } = await supabase.auth.signOut()
      
      if (signOutError) {
        setError(signOutError.message)
        return false
      }
      
      setUser(null)
      setProfile(null)
      router.push('/auth/login')
      return true
    } catch (err) {
      console.error('Logout error:', err)
      setError('An unexpected error occurred')
      return false
    }
  }
  
  // Role-based helpers
  const isAuthenticated = !!user
  const isStudent = profile?.role === 'student'
  const isHod = profile?.role === 'hod'
  const isStaff = profile?.role === 'staff'
  const isAdmin = profile?.role === 'admin'

  return {
    user,
    profile,
    loading,
    error,
    login,
    logout,
    isAuthenticated,
    isStudent,
    isHod,
    isStaff,
    isAdmin
  }
}

export default useAuth