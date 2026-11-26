import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { verifyJWT, AUTH_COOKIE_NAME } from '@/lib/auth'
import ScoreEntryForm from './ScoreEntryForm'

export const dynamic = 'force-dynamic'

export default async function ScoresPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
  const payload = token ? await verifyJWT(token) : null

  if (!payload || payload.role !== 'TEACHER') return <div>Unauthorized</div>

  const config = await prisma.schoolConfig.findFirst()
  const sessionYear = config?.activeSession || '2025/2026'
  const activeTerm = config?.activeTerm || '1st'

  // Fetch the teacher's assigned class and its students
  const teacher = await prisma.teacher.findUnique({
    where: { id: payload.id },
    include: {
      classArm: {
        include: {
          students: {
            where: { status: 'ACTIVE' },
            orderBy: { firstName: 'asc' }
          }
        }
      }
    }
  })

  if (!teacher?.classArm) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Score Entry</h2>
          <p className="text-slate-500 mt-1">{activeTerm} Term · {sessionYear} Session</p>
        </div>
        <div className="p-10 text-center bg-white border border-slate-200 rounded-2xl">
          <p className="text-slate-500">You have not been assigned a class. Contact the administrator.</p>
        </div>
      </div>
    )
  }

  const subjects = await prisma.subject.findMany({ orderBy: { name: 'asc' } })

  const students = teacher.classArm.students.map(s => ({
    ...s,
    middleName: s.middleName ?? undefined,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Score Entry</h2>
        <p className="text-slate-500 mt-1">
          {teacher.classArm.name} · {activeTerm} Term · {sessionYear} Session
        </p>
      </div>

      <ScoreEntryForm
        classArmId={teacher.classArm.id}
        classArmName={teacher.classArm.name}
        students={students}
        subjects={subjects}
        sessionYear={sessionYear}
        term={activeTerm}
      />
    </div>
  )
}
