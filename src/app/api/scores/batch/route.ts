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
      studentId,
      classArmId,
      term,
      sessionYear,
      entries, // Array of { subjectId, firstTest, secondTest, exam }
      affectiveTraits,
      psychomotorTraits,
      classTeacherRemark,
    } = body

    if (!studentId || !classArmId || !term || !sessionYear || !Array.isArray(entries)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if broadsheet is locked/released
    const broadsheet = await prisma.broadsheetState.findUnique({
      where: {
        classArmId_sessionId_term: { classArmId, term, sessionId: sessionYear }
      }
    })

    if (broadsheet && broadsheet.status !== 'DRAFT') {
      return NextResponse.json(
        { error: 'Broadsheet is locked or released. Scores cannot be modified.' },
        { status: 403 }
      )
    }

    // Filter only entries that have at least one score value
    const validEntries = entries.filter(
      (e: any) =>
        e.subjectId &&
        (e.firstTest !== '' || e.secondTest !== '' || e.exam !== '')
    )

    if (validEntries.length === 0) {
      return NextResponse.json({ error: 'No valid score entries provided' }, { status: 400 })
    }

    // Upsert all score records in a transaction
    const results = await prisma.$transaction(
      validEntries.map((entry: any) => {
        const firstTest = Number(entry.firstTest) || 0
        const secondTest = Number(entry.secondTest) || 0
        const exam = Number(entry.exam) || 0
        const total = firstTest + secondTest + exam
        const { grade, remark } = computeGrade(total)

        return prisma.scoreRecord.upsert({
          where: {
            studentId_subjectId_sessionId_term: {
              studentId,
              subjectId: entry.subjectId,
              term,
              sessionId: sessionYear,
            },
          },
          update: { firstTest, secondTest, exam, total, grade, remark, classArmId },
          create: {
            studentId,
            subjectId: entry.subjectId,
            classArmId,
            term,
            sessionId: sessionYear,
            firstTest,
            secondTest,
            exam,
            total,
            grade,
            remark,
          },
        })
      })
    )

    // Save affective & psychomotor traits
    await prisma.affectivePsychomotorRecord.upsert({
      where: {
        studentId_sessionId_term: { studentId, sessionId: sessionYear, term }
      },
      update: {
        observationTraits: JSON.stringify(affectiveTraits || {}),
        physicalSkills: JSON.stringify(psychomotorTraits || {}),
        classTeacherRemark: classTeacherRemark || null,
      },
      create: {
        studentId,
        sessionId: sessionYear,
        term,
        observationTraits: JSON.stringify(affectiveTraits || {}),
        physicalSkills: JSON.stringify(psychomotorTraits || {}),
        classTeacherRemark: classTeacherRemark || null,
      },
    })

    // Compute per-student aggregate
    const grandTotal = results.reduce((sum, r) => sum + (r.total || 0), 0)
    const average = results.length > 0 ? (grandTotal / results.length).toFixed(1) : '0.0'

    return NextResponse.json({
      success: true,
      saved: results.length,
      grandTotal,
      average,
    })
  } catch (error) {
    console.error('Batch Score Entry Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
