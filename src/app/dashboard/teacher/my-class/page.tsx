import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { verifyJWT, AUTH_COOKIE_NAME } from '@/lib/auth'
import { Users, AlertCircle, GraduationCap } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function MyClassPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
  const payload = token ? await verifyJWT(token) : null

  if (!payload || payload.role !== 'TEACHER') {
    return (
      <div className="p-8 text-center bg-white border border-red-200 rounded-2xl text-red-700">
        Unauthorized access
      </div>
    )
  }

  const teacher = await prisma.teacher.findUnique({
    where: { id: payload.id },
    include: {
      classArm: {
        include: {
          students: {
            where: { status: 'ACTIVE' },
            orderBy: [{ firstName: 'asc' }, { lastName: 'asc' }]
          }
        }
      }
    }
  })

  if (!teacher?.classArm) {
    return (
      <div className="p-12 text-center bg-white border border-slate-200/80 rounded-2xl shadow-sm max-w-lg mx-auto my-8">
        <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">No Form Class Assigned</h3>
        <p className="text-slate-500 text-sm mt-2 leading-relaxed">
          You have not been assigned as a form teacher for any class arm yet. You can still access score entry for the subjects you teach.
        </p>
      </div>
    )
  }

  const students = teacher.classArm.students

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            Form Class: {teacher.classArm.name}
            <span className="text-xs font-semibold px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
              {students.length} Enrolled Students
            </span>
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Class roster and student information for {teacher.classArm.name}.
          </p>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" />
            Class Roster
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Admission No.</th>
                <th className="px-6 py-4">Gender</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-slate-400">
                    No active students enrolled in this class arm yet.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                        {student.firstName[0]}{student.lastName[0]}
                      </div>
                      <span>
                        {student.firstName} {student.middleName ? `${student.middleName} ` : ''}{student.lastName}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200/80 rounded-lg">
                        {student.admissionNumber || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 capitalize font-medium">
                      {student.gender.toLowerCase()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
