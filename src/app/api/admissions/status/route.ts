import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const code = searchParams.get('code')
  const phone = searchParams.get('phone')

  if (!code && !phone) {
    return NextResponse.json({ error: 'Tracking code or guardian phone is required' }, { status: 400 })
  }

  try {
    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { trackingCode: code || undefined },
          { guardianWhatsApp: phone || undefined },
          { guardianPhone: phone || undefined }
        ]
      },
      include: {
        classArm: true
      }
    })

    if (!student) {
      return NextResponse.json({ error: 'No application found' }, { status: 404 })
    }

    return NextResponse.json({
      firstName: student.firstName,
      lastName: student.lastName,
      status: student.status,
      appliedLevel: student.appliedLevel,
      admissionNumber: student.admissionNumber,
      classArm: student.classArm?.name,
      passportUrl: student.passportUrl
    })

  } catch (error) {
    console.error('Status Lookup Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
