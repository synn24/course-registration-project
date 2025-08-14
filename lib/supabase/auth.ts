import { supabase } from './client'
import { createServerSupabaseClient } from './server'
import { User } from '@supabase/supabase-js'
import { Database } from './types'

export type Profile = Database['public']['Tables']['profiles']['Row']

export async function signIn(email: string, password: string) {

 console.log("api key", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
 console.log("url", process.env.NEXT_PUBLIC_SUPABASE_URL);
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  return { data, error }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export async function getCurrentUser(): Promise<User | null> {
  const { data } = await supabase.auth.getUser()
  return data?.user || null
}

export async function getUserProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error) {
    console.error('Error fetching user profile:', error)
    return null
  }
  
  return data
}

export async function getUserProfileServer(userId: string): Promise<Profile | null> {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error) {
    console.error('Error fetching user profile:', error)
    return null
  }
  
  return data
}

export async function getServerSession() {
  const supabase = createServerSupabaseClient()
  return await supabase.auth.getSession()
}