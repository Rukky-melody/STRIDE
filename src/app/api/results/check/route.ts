import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { computePositions } from '@/lib/grading'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const admissionNumber = searchParams.get('admissionNumber')
  const term = searchParams.get('term') || '1st'
  const sessionYear = searchParams.get('sessionYear') || '2025/2026'

  if (!admissionNumber) {
    return NextResponse.json({ error: 'Admission Number is required' }, { status: 400 })
  }

  try {
    const student = await prisma.student.findUnique({
      where: { admissionNumber },
      include: { classArm: { include: { formTeacher: true } } }
    })

    if (!student || student.status !== 'ACTIVE') {
      return NextResponse.json({ error: 'Valid student not found' }, { status: 404 })
    }

    if (!student.classArmId) {
      return NextResponse.json({ error: 'Student is not assigned to a class' }, { status: 400 })
    }

    const broadsheet = await prisma.broadsheetState.findUnique({
      where: {
        classArmId_sessionId_term: {
          classArmId: student.classArmId,
          term,
          sessionId: sessionYear
        }
      }
    })

    if (broadsheet?.status !== 'RELEASED') {
      return NextResponse.json({ error: 'Results for this term have not been released yet.' }, { status: 403 })
    }

    // Fetch scores
    const scores = await prisma.scoreRecord.findMany({
      where: { studentId: student.id, term, sessionId: sessionYear },
      include: { subject: true }
    })

    // Fetch traits
    const traits = await prisma.affectivePsychomotorRecord.findUnique({
      where: { studentId_sessionId_term: { studentId: student.id, sessionId: sessionYear, term } }
    })

    // Dynamically compute position for the entire class to get this student's position
    const classScores = await prisma.scoreRecord.findMany({
      where: { classArmId: student.classArmId, term, sessionId: sessionYear }
    })
    
    // Group totals by student
    const studentTotalsMap: Record<string, number> = {}
    classScores.forEach(s => {
      if (!studentTotalsMap[s.studentId]) studentTotalsMap[s.studentId] = 0
      studentTotalsMap[s.studentId] += (s.total || 0)
    })
    
    const studentTotalsArray = Object.keys(studentTotalsMap).map(sid => ({
      studentId: sid,
      total: studentTotalsMap[sid]
    }))

    const ranked = computePositions(studentTotalsArray)
    const myRank = ranked.find(r => r.studentId === student.id)
    
    // Calculate class average
    const totalClassScore = studentTotalsArray.reduce((sum, st) => sum + st.total, 0)
    const classAverage = studentTotalsArray.length > 0 ? (totalClassScore / studentTotalsArray.length).toFixed(2) : 0

    return NextResponse.json({
      student: {
        name: `${student.firstName} ${student.middleName || ''} ${student.lastName}`,
        admissionNumber: student.admissionNumber,
        gender: student.gender,
        classArm: student.classArm?.name,
        formTeacher: student.classArm?.formTeacher?.name,
        passportUrl: student.passportUrl
      },
      term,
      sessionYear,
      scores,
      traits: {
        affective: traits?.observationTraits ? JSON.parse(traits.observationTraits) : {},
        psychomotor: traits?.physicalSkills ? JSON.parse(traits.physicalSkills) : {}
      },
      summary: {
        totalScore: myRank?.total || 0,
        position: myRank?.position || '-',
        average: classAverage
      }
    })

  } catch (error) {
    console.error('Result Check Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
