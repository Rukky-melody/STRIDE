import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { comparePassword, signJWT, AUTH_COOKIE_NAME } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const { email, password, role } = await req.json()

    if (!email || !password || !role) {
      return NextResponse.json({ error: 'Missing credentials' }, { status: 400 })
    }

    let user
    if (role === 'SUPERADMIN') {
      user = await prisma.superadmin.findUnique({ where: { email } })
    } else if (role === 'TEACHER') {
      user = await prisma.teacher.findUnique({ where: { email } })
    } else {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
    }

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    if (role === 'TEACHER' && !(user as any).isActive) {
      return NextResponse.json({ error: 'Account deactivated' }, { status: 403 })
    }

    const isValid = await comparePassword(password, user.hashedPassword)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const token = await signJWT({ id: user.id, role, email: user.email })
    
    const response = NextResponse.json({ success: true }, { status: 200 })
    
    // Set HTTP-only cookie
    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 8 // 8 hours
    })

    return response

  } catch (error) {
    console.error('Login Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
