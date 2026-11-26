import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { sendTeacherWelcomeEmail } from '@/lib/email'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const teachers = await prisma.teacher.findMany({
      include: { classArm: true },
      orderBy: { name: 'asc' }
    })
    return NextResponse.json(teachers)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch teachers' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, email, phone, classArmId } = body

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and Email are required' }, { status: 400 })
    }

    // Check if email exists
    const existing = await prisma.teacher.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
    }

    // Default password for new teachers
    const tempPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'ChangeMe@123'
    const hashedPassword = await hashPassword(tempPassword)

    const teacher = await prisma.teacher.create({
      data: {
        name,
        email,
        phone,
        hashedPassword,
        mustChangePassword: true,
        ...(classArmId ? { classArm: { connect: { id: classArmId } } } : {})
      },
      include: { classArm: true }
    })

    // Notify teacher asynchronously
    sendTeacherWelcomeEmail(teacher.email, teacher.name, tempPassword).catch(console.error)

    return NextResponse.json({ success: true, teacher }, { status: 201 })
  } catch (error) {
    console.error('Create Teacher Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
