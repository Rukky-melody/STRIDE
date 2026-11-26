import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const pendingStudents = await prisma.student.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'asc' },
    })
    
    return NextResponse.json(pendingStudents)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch queue' }, { status: 500 })
  }
}
