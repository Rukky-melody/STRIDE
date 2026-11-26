import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyJWT, AUTH_COOKIE_NAME } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
    const payload = token ? await verifyJWT(token) : null

    if (!payload || payload.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get('studentId')
    const term = searchParams.get('term')
    const sessionYear = searchParams.get('sessionYear')

    if (!studentId || !term || !sessionYear) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 })
    }

    const [scores, traits] = await Promise.all([
      prisma.scoreRecord.findMany({
        where: { studentId, term, sessionId: sessionYear },
        include: { subject: true },
      }),
      prisma.affectivePsychomotorRecord.findUnique({
        where: { studentId_sessionId_term: { studentId, sessionId: sessionYear, term } },
      }),
    ])

    return NextResponse.json({
      scores,
      traits: {
        affective: traits?.observationTraits ? JSON.parse(traits.observationTraits) : {},
        psychomotor: traits?.physicalSkills ? JSON.parse(traits.physicalSkills) : {},
        classTeacherRemark: traits?.classTeacherRemark || '',
      },
    })
  } catch (error) {
    console.error('Student Scores Fetch Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
