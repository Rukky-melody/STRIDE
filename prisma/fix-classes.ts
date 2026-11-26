import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import dotenv from 'dotenv'

dotenv.config()
const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  const map: Record<string, string> = {
    'Primary 1 Gold': 'Basic 1',
    'Primary 2 Gold': 'Basic 2',
    'Primary 3 Gold': 'Basic 3',
    'Primary 4 Gold': 'Basic 4',
    'Primary 5 Gold': 'Basic 5',
    'Primary 6 Gold': 'Basic 6',
    'JSS 1 Silver': 'JSS 1',
    'JSS 2 Silver': 'JSS 2',
    'JSS 3 Silver': 'JSS 3',
  }

  for (const [oldName, newName] of Object.entries(map)) {
    // 1. Check if the newly seeded duplicate exists, delete it first to avoid unique constraint issues
    const duplicate = await prisma.classArm.findUnique({ where: { name: newName } })
    if (duplicate) {
      // It was just seeded, shouldn't have foreign keys
      try {
        await prisma.classArm.delete({ where: { name: newName } })
        console.log(`Deleted duplicate: ${newName}`)
      } catch (e) {
        console.error(`Failed to delete duplicate ${newName}, it might have relations.`, e)
      }
    }

    // 2. Update the old record's name and level
    const oldClass = await prisma.classArm.findUnique({ where: { name: oldName } })
    if (oldClass) {
      await prisma.classArm.update({
        where: { id: oldClass.id },
        data: { name: newName, level: newName.startsWith('Basic') ? newName : newName }
      })
      console.log(`Updated ${oldName} to ${newName}`)
    }
  }

  // Also delete Primary 6 if it was renamed to Basic 6 and the user only wants Basic 1 to 5.
  // Actually, I'll keep Basic 6 in case they need it, they can just ignore it or delete it later.
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
