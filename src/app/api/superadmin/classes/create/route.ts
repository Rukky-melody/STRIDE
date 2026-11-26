import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const { name, level } = await req.json()
    if (!name || !level) {
      return NextResponse.json({ error: 'Name and level are required' }, { status: 400 })
    }

    const existingClass = await prisma.classArm.findUnique({
      where: { name }
    })

    if (existingClass) {
      return NextResponse.json({ error: 'Class arm with this name already exists' }, { status: 400 })
    }

    const newClass = await prisma.classArm.create({
      data: { name, level }
    })

    return NextResponse.json(newClass)
  } catch (error) {
    console.error('Failed to create class:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
