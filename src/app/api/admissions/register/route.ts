import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { generateTrackingCode } from '@/lib/utils'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { 
      firstName, lastName, middleName, gender, dateOfBirth, 
      appliedLevel, guardianWhatsApp, guardianPhone, 
      guardianEmail, passportUrl 
    } = body

    // Basic validation
    if (!firstName || !lastName || !gender || !dateOfBirth || !appliedLevel || !guardianWhatsApp) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const trackingCode = generateTrackingCode()

    const student = await prisma.student.create({
      data: {
        firstName,
        lastName,
        middleName,
        gender,
        dateOfBirth: new Date(dateOfBirth),
        appliedLevel,
        guardianWhatsApp,
        guardianPhone,
        guardianEmail,
        passportUrl,
        trackingCode,
        status: 'PENDING',
      }
    })

    return NextResponse.json({ 
      message: 'Registration successful',
      trackingCode: student.trackingCode 
    }, { status: 201 })

  } catch (error) {
    console.error('Registration Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
