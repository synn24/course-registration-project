import { createClient } from '@supabase/supabase-js'
import { Database } from './types'

// Check if we have valid Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Create a mock mode flag
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey)

// Provide default values for development to prevent errors when env vars are missing
const url = supabaseUrl || 'https://mock.supabase.co'
const key = supabaseAnonKey || 'mock-anon-key'

// Only show warning in development
if (!isSupabaseConfigured && process.env.NODE_ENV === 'development') {
  console.warn('⚠️  Supabase environment variables not configured. Running in mock mode.')
  console.warn('To use real authentication, set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
}

export const supabase = createClient<Database>(url, key)