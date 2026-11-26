import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyJWT, AUTH_COOKIE_NAME } from '@/lib/auth'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public assets and public routes
  if (
    pathname.startsWith('/_next') || 
    pathname.startsWith('/api') || 
    pathname === '/' ||
    pathname === '/enroll' ||
    pathname === '/status' ||
    pathname === '/results'
  ) {
    // API routes handle their own auth
    return NextResponse.next()
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value

  // Protected Dashboard Routes
  if (pathname.startsWith('/dashboard')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    const payload = await verifyJWT(token)
    if (!payload) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // Role-based access control
    if (pathname.startsWith('/dashboard/superadmin') && payload.role !== 'SUPERADMIN') {
      return NextResponse.redirect(new URL('/dashboard/teacher/my-class', request.url))
    }

    if (pathname.startsWith('/dashboard/teacher')) {
      if (payload.role !== 'TEACHER') {
        return NextResponse.redirect(new URL('/dashboard/superadmin/students', request.url))
      }
      
      // Enforce password change for new teachers
      if (payload.mustChangePassword && pathname !== '/dashboard/teacher/change-password') {
        return NextResponse.redirect(new URL('/dashboard/teacher/change-password', request.url))
      }
    }
  }

  // Auth pages (Login)
  if (pathname === '/login') {
    if (token) {
      const payload = await verifyJWT(token)
      if (payload) {
        if (payload.role === 'SUPERADMIN') {
          return NextResponse.redirect(new URL('/dashboard/superadmin/students', request.url))
        } else {
          return NextResponse.redirect(new URL('/dashboard/teacher/my-class', request.url))
        }
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/login'
  ],
}
