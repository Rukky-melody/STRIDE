import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyJWT, AUTH_COOKIE_NAME, signJWT } from '@/lib/auth'
import { cookies } from 'next/headers'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
    const payload = token ? await verifyJWT(token) : null

    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { oldPassword, newPassword } = await req.json()

    if (!oldPassword || !newPassword || newPassword.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long' }, { status: 400 })
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10)

    if (payload.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({ where: { id: payload.id } })
      if (!teacher) {
        return NextResponse.json({ error: 'Teacher account not found' }, { status: 404 })
      }

      const isMatch = await bcrypt.compare(oldPassword, teacher.hashedPassword)
      if (!isMatch) {
        return NextResponse.json({ error: 'Incorrect current password' }, { status: 400 })
      }

      await prisma.teacher.update({
        where: { id: teacher.id },
        data: {
          hashedPassword: hashedNewPassword,
          mustChangePassword: false
        }
      })

      // Issue an updated token with mustChangePassword = false
      const newToken = await signJWT({
        id: teacher.id,
        email: teacher.email,
        role: 'TEACHER',
        mustChangePassword: false
      })

      cookieStore.set(AUTH_COOKIE_NAME, newToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24
      })

      return NextResponse.json({ success: true, message: 'Password updated successfully' })

    } else if (payload.role === 'SUPERADMIN') {
      const admin = await prisma.superadmin.findUnique({ where: { id: payload.id } })
      if (!admin) {
        return NextResponse.json({ error: 'Admin account not found' }, { status: 404 })
      }

      const isMatch = await bcrypt.compare(oldPassword, admin.hashedPassword)
      if (!isMatch) {
        return NextResponse.json({ error: 'Incorrect current password' }, { status: 400 })
      }

      await prisma.superadmin.update({
        where: { id: admin.id },
        data: {
          hashedPassword: hashedNewPassword
        }
      })

      return NextResponse.json({ success: true, message: 'Password updated successfully' })
    }

    return NextResponse.json({ error: 'Unsupported user role' }, { status: 400 })
  } catch (error) {
    console.error('Change Password Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
