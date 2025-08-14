import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  
  // Create a Supabase client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) {
          return req.cookies.get(name)?.value
        },
        set(name, value, options) {
          res.cookies.set({ name, value, ...options })
        },
        remove(name, options) {
          res.cookies.set({ name, value: '', ...options })
        }
      }
    }
  )
  
  // Check if we have a session
  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Authentication check for protected routes
  const isAuthRoute = req.nextUrl.pathname.startsWith('/auth')
  const isProtectedRoute = 
    req.nextUrl.pathname.startsWith('/student') || 
    req.nextUrl.pathname.startsWith('/staff') || 
    req.nextUrl.pathname.startsWith('/hod') || 
    req.nextUrl.pathname.startsWith('/admin')

  // If accessing auth routes while logged in, redirect to appropriate dashboard
  if (isAuthRoute && session) {
    // Get user profile to determine role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, department')
      .eq('id', session.user.id)
      .single()

    // Redirect based on role
    if (profile) {
      switch (profile.role) {
        case 'student':
          return NextResponse.redirect(new URL('/student/dashboard', req.url))
        case 'hod':
          return NextResponse.redirect(new URL('/hod/dashboard', req.url))
        case 'staff':
          return NextResponse.redirect(new URL(`/staff/dashboard?dept=${profile.department?.toLowerCase() || ''}`, req.url))
        case 'admin':
          return NextResponse.redirect(new URL('/admin/dashboard', req.url))
        default:
          return NextResponse.redirect(new URL('/', req.url))
      }
    }
  }

  // If accessing protected routes without being logged in, redirect to login
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL(`/auth/login?redirect=${encodeURIComponent(req.nextUrl.pathname)}`, req.url))
  }

  return res
}

// Only run middleware on specific routes
export const config = {
  matcher: [
    '/auth/:path*',
    '/student/:path*',
    '/staff/:path*',
    '/hod/:path*',
    '/admin/:path*',
  ],
}