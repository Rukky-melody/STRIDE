import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    // In a real app, we might want to capture the rejection reason
    // const { reason } = await req.json()

    const student = await prisma.student.update({
      where: { id },
      data: { status: 'ARCHIVED' } // Soft delete / reject
    })

    return NextResponse.json({ success: true, student })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to reject application' }, { status: 500 })
  }
}
