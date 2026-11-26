import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { computeGrade } from '@/lib/grading'
import { verifyJWT, AUTH_COOKIE_NAME } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
    const payload = token ? await verifyJWT(token) : null

    if (!payload || payload.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { 
      studentId, subjectId, classArmId, term, sessionYear,
      firstTest = 0, secondTest = 0, exam = 0,
      affectiveTraits, psychomotorTraits 
    } = body

    if (!studentId || !subjectId || !term || !sessionYear) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if broadsheet is locked
    const broadsheet = await prisma.broadsheetState.findUnique({
      where: {
        classArmId_sessionId_term: {
          classArmId,
          term,
          sessionId: sessionYear
        }
      }
    })

    if (broadsheet && broadsheet.status !== 'DRAFT') {
      return NextResponse.json({ error: 'Broadsheet is locked or released for this term' }, { status: 403 })
    }

    const total = Number(firstTest) + Number(secondTest) + Number(exam)
    const { grade, remark } = computeGrade(total)

    // Save academic score
    const scoreRecord = await prisma.scoreRecord.upsert({
      where: {
        studentId_subjectId_sessionId_term: {
          studentId,
          subjectId,
          term,
          sessionId: sessionYear
        }
      },
      update: {
        firstTest: Number(firstTest),
        secondTest: Number(secondTest),
        exam: Number(exam),
        total,
        grade,
        remark,
      },
      create: {
        studentId,
        subjectId,
        classArmId,
        term,
        sessionId: sessionYear,
        firstTest: Number(firstTest),
        secondTest: Number(secondTest),
        exam: Number(exam),
        total,
        grade,
        remark,
      }
    })

    // Save Affective & Psychomotor traits in the separate model
    await prisma.affectivePsychomotorRecord.upsert({
      where: {
        studentId_sessionId_term: {
          studentId,
          sessionId: sessionYear,
          term
        }
      },
      update: {
        observationTraits: JSON.stringify(affectiveTraits || {}),
        physicalSkills: JSON.stringify(psychomotorTraits || {})
      },
      create: {
        studentId,
        sessionId: sessionYear,
        term,
        observationTraits: JSON.stringify(affectiveTraits || {}),
        physicalSkills: JSON.stringify(psychomotorTraits || {})
      }
    })

    return NextResponse.json({ success: true, scoreRecord })

  } catch (error) {
    console.error('Score Entry Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
