import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Fetch active term/session for broadsheet status lookup
    const config = await prisma.schoolConfig.findFirst()
    const sessionYear = config?.activeSession || '2025/2026'
    const activeTerm = config?.activeTerm || '1st'

    const classArms = await prisma.classArm.findMany({
      include: {
        formTeacher: true,
        broadsheetStates: {
          where: { sessionId: sessionYear, term: activeTerm }
        }
      },
      orderBy: [{ level: 'asc' }, { name: 'asc' }]
    })

    const result = classArms.map(c => ({
      id: c.id,
      name: c.name,
      level: c.level,
      formTeacher: c.formTeacher ? { id: c.formTeacher.id, name: c.formTeacher.name } : null,
      broadsheetStatus: c.broadsheetStates[0]?.status ?? 'DRAFT',
    }))

    return NextResponse.json({ classes: result, term: activeTerm, sessionYear })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch class arms' }, { status: 500 })
  }
}
