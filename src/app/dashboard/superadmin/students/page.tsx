import prisma from '@/lib/prisma'
import { Users, Search, GraduationCap } from 'lucide-react'
import StudentsClientDirectory from './StudentsClientDirectory'

export const dynamic = 'force-dynamic'

export default async function StudentsDirectoryPage() {
  const students = await prisma.student.findMany({
    where: { status: 'ACTIVE' },
    include: { classArm: true },
    orderBy: [
      { classArm: { name: 'asc' } },
      { firstName: 'asc' }
    ]
  })

  const classArms = await prisma.classArm.findMany({
    orderBy: { name: 'asc' }
  })

  const formattedStudents = students.map(s => ({
    id: s.id,
    firstName: s.firstName,
    lastName: s.lastName,
    middleName: s.middleName || '',
    gender: s.gender,
    admissionNumber: s.admissionNumber || '-',
    classArmName: s.classArm?.name || 'Unassigned',
    classArmId: s.classArmId || ''
  }))

  return (
    <StudentsClientDirectory 
      students={formattedStudents} 
      classArms={classArms.map(c => ({ id: c.id, name: c.name }))} 
    />
  )
}
