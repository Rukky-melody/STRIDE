import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { sendAdmissionSMS } from '@/lib/sms'
import { sendAdmissionEmail } from '@/lib/email'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { classArmId } = await req.json()

    if (!classArmId) {
      return NextResponse.json({ error: 'Class arm assignment is required' }, { status: 400 })
    }

    const student = await prisma.student.findUnique({
      where: { id },
      include: { classArm: true }
    })

    if (!student || student.status !== 'PENDING') {
      return NextResponse.json({ error: 'Valid pending student not found' }, { status: 404 })
    }

    const classArm = await prisma.classArm.findUnique({ where: { id: classArmId } })
    if (!classArm) {
      return NextResponse.json({ error: 'Class arm not found' }, { status: 404 })
    }

    const config = await prisma.schoolConfig.findFirst()
    const sessionYear = config?.activeSession || '2025/2026'

    // Atomic admission number generation inside a transaction
    const updatedStudent = await prisma.$transaction(async (tx) => {
      // 1. Get or create admission counter for this session and class level
      const counter = await tx.admissionCounter.upsert({
        where: {
          sessionId_classLevel: {
            sessionId: sessionYear,
            classLevel: classArm.level
          }
        },
        update: {
          lastSequence: { increment: 1 }
        },
        create: {
          sessionId: sessionYear,
          classLevel: classArm.level,
          lastSequence: 1
        }
      })

      // 2. Format: CCS/2025/JSS1/001
      const sequence = String(counter.lastSequence).padStart(3, '0')
      const yearPrefix = sessionYear.split('/')[0] // '2025'
      const levelCode = classArm.level.replace(/\s+/g, '').toUpperCase()
      const admissionNumber = `CCS/${yearPrefix}/${levelCode}/${sequence}`

      // 3. Update the student
      return await tx.student.update({
        where: { id },
        data: {
          status: 'ACTIVE',
          classArmId: classArm.id,
          admissionNumber,
        },
        include: { classArm: true }
      })
    })

    // Fire notifications asynchronously (don't await so we don't block response)
    sendAdmissionSMS(
      updatedStudent.guardianWhatsApp, 
      updatedStudent.firstName, 
      updatedStudent.admissionNumber!, 
      updatedStudent.classArm!.name
    ).catch(console.error)

    if (updatedStudent.guardianEmail) {
      sendAdmissionEmail(
        updatedStudent.guardianEmail,
        updatedStudent.firstName,
        updatedStudent.admissionNumber!,
        updatedStudent.classArm!.name
      ).catch(console.error)
    }

    return NextResponse.json({ 
      success: true, 
      student: updatedStudent 
    }, { status: 200 })

  } catch (error) {
    console.error('Approval Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
