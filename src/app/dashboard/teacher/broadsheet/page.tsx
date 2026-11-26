import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { verifyJWT, AUTH_COOKIE_NAME } from '@/lib/auth'
import { computePositions } from '@/lib/grading'
import { BroadsheetView } from '@/app/dashboard/teacher/broadsheet/BroadsheetClient'

export const dynamic = 'force-dynamic'

export default async function TeacherBroadsheetPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
  const payload = token ? await verifyJWT(token) : null

  if (!payload || payload.role !== 'TEACHER') {
    return <div>Unauthorized</div>
  }

  const teacher = await prisma.teacher.findUnique({
    where: { id: payload.id },
    include: { classArm: true }
  })

  if (!teacher?.classArm) {
    return (
      <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl">
        <h3 className="text-lg font-medium text-slate-900">No Form Class Assigned</h3>
        <p className="text-slate-500 mt-1">Broadsheets are only available to form teachers for their assigned class.</p>
      </div>
    )
  }

  const config = await prisma.schoolConfig.findFirst()
  const sessionYear = config?.activeSession || '2025/2026'
  const activeTerm = config?.activeTerm || '1st'

  const broadsheetState = await prisma.broadsheetState.findUnique({
    where: {
      classArmId_sessionId_term: {
        classArmId: teacher.classArm.id,
        sessionId: sessionYear,
        term: activeTerm
      }
    }
  })

  const students = await prisma.student.findMany({
    where: { classArmId: teacher.classArm.id, status: 'ACTIVE' },
    orderBy: { firstName: 'asc' }
  })

  const scores = await prisma.scoreRecord.findMany({
    where: { classArmId: teacher.classArm.id, sessionId: sessionYear, term: activeTerm },
    include: { subject: true }
  })

  const traits = await prisma.affectivePsychomotorRecord.findMany({
    where: {
      studentId: { in: students.map(s => s.id) },
      sessionId: sessionYear,
      term: activeTerm
    }
  })

  // Build unique subjects ordered by name
  const subjectsMap = new Map<string, { id: string; name: string; code: string }>()
  scores.forEach(s => {
    if (!subjectsMap.has(s.subjectId)) {
      subjectsMap.set(s.subjectId, s.subject)
    }
  })
  const subjects = Array.from(subjectsMap.values()).sort((a, b) => a.name.localeCompare(b.name))

  // Compute positions across class
  const studentTotalsMap: Record<string, number> = {}
  scores.forEach(s => {
    if (!studentTotalsMap[s.studentId]) studentTotalsMap[s.studentId] = 0
    studentTotalsMap[s.studentId] += (s.total || 0)
  })
  const ranked = computePositions(
    Object.keys(studentTotalsMap).map(sid => ({ studentId: sid, total: studentTotalsMap[sid] }))
  )

  // Build serialized student data for the client component
  const studentsData = students.map(student => {
    const studentScores = scores.filter(s => s.studentId === student.id)
    const traitRecord = traits.find(t => t.studentId === student.id)
    const rankEntry = ranked.find(r => r.studentId === student.id)
    const grandTotal = studentScores.reduce((sum, s) => sum + (s.total || 0), 0)
    const average = studentScores.length > 0 ? (grandTotal / studentScores.length).toFixed(1) : '0.0'

    return {
      id: student.id,
      firstName: student.firstName,
      lastName: student.lastName,
      middleName: student.middleName ?? undefined,
      gender: student.gender,
      admissionNumber: student.admissionNumber ?? undefined,
      grandTotal,
      average,
      position: rankEntry?.position ?? '-',
      scores: studentScores.map(s => ({
        id: s.id,
        subjectId: s.subjectId,
        subject: s.subject,
        firstTest: s.firstTest ?? null,
        secondTest: s.secondTest ?? null,
        exam: s.exam ?? null,
        total: s.total ?? null,
        grade: s.grade ?? null,
        remark: s.remark ?? null,
      })),
      traits: {
        affective: traitRecord?.observationTraits ? JSON.parse(traitRecord.observationTraits) : {},
        psychomotor: traitRecord?.physicalSkills ? JSON.parse(traitRecord.physicalSkills) : {},
        classTeacherRemark: traitRecord?.classTeacherRemark ?? undefined,
      }
    }
  })

  // Sort by grand total descending
  studentsData.sort((a, b) => b.grandTotal - a.grandTotal)

  return (
    <BroadsheetView
      classArmId={teacher.classArm.id}
      classArmName={teacher.classArm.name}
      formTeacherName={teacher.name}
      term={activeTerm}
      sessionYear={sessionYear}
      broadsheetStatus={broadsheetState?.status ?? 'DRAFT'}
      subjects={subjects}
      students={studentsData}
    />
  )
}
