import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const { classArmId, term, sessionYear, action } = await req.json()

    if (!classArmId || !term || !sessionYear || !action) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 })
    }

    if (action === 'COMPILE') {
      // Create broadsheet draft if it doesn't exist
      await prisma.broadsheetState.upsert({
        where: { classArmId_sessionId_term: { classArmId, term, sessionId: sessionYear } },
        update: {},
        create: { classArmId, term, sessionId: sessionYear, status: 'DRAFT' }
      })
      return NextResponse.json({ success: true, message: 'Broadsheet compiled dynamically.' })

    } else if (action === 'RELEASE' || action === 'LOCK') {
      const status = action === 'RELEASE' ? 'RELEASED' : 'LOCKED'
      
      const broadsheet = await prisma.broadsheetState.upsert({
        where: { classArmId_sessionId_term: { classArmId, term, sessionId: sessionYear } },
        update: { status },
        create: { classArmId, term, sessionId: sessionYear, status }
      })

      return NextResponse.json({ success: true, broadsheet })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })

  } catch (error) {
    console.error('Broadsheet Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
