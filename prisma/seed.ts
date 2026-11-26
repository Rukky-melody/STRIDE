require('dotenv').config()
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
const { PrismaPg } = require('@prisma/adapter-pg')
const { Pool } = require('pg')

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Starting DB Seed...')

  // 1. Create Superadmin
  const adminPassword = await bcrypt.hash('ChangeMe@123', 12)
  const superadmin = await prisma.superadmin.upsert({
    where: { email: 'superadmin@christarcrowns.edu.ng' },
    update: {},
    create: {
      name: 'System Administrator',
      email: 'superadmin@christarcrowns.edu.ng',
      hashedPassword: adminPassword,
    },
  })
  console.log(`✅ Superadmin created: ${superadmin.email}`)

  // 2. Create Default Active Session
  const session = await prisma.session.upsert({
    where: { year: '2025/2026' },
    update: {},
    create: {
      year: '2025/2026',
      isActive: true,
    },
  })
  console.log(`✅ Default Session created: ${session.year}`)

  // 3. Create Default School Config
  const configs = await prisma.schoolConfig.findMany()
  if (configs.length === 0) {
    await prisma.schoolConfig.create({
      data: {
        activeSession: '2025/2026',
        activeTerm: '1st',
        nextTermFees: '50,000 NGN',
      },
    })
    console.log(`✅ SchoolConfig created`)
  }

  // 4. Create Class Arms (Basic, JSS, and SSS)
  const classes = [
    { name: 'Basic 1', level: 'Basic 1' },
    { name: 'Basic 2', level: 'Basic 2' },
    { name: 'Basic 3', level: 'Basic 3' },
    { name: 'Basic 4', level: 'Basic 4' },
    { name: 'Basic 5', level: 'Basic 5' },
    { name: 'Basic 6', level: 'Basic 6' },
    { name: 'JSS 1', level: 'JSS 1' },
    { name: 'JSS 2', level: 'JSS 2' },
    { name: 'JSS 3', level: 'JSS 3' },
    { name: 'SSS 1', level: 'SSS 1' },
    { name: 'SSS 2', level: 'SSS 2' },
    { name: 'SSS 3', level: 'SSS 3' },
  ]
  
  for (const c of classes) {
    await prisma.classArm.upsert({
      where: { name: c.name },
      update: {},
      create: { name: c.name, level: c.level },
    })
  }
  console.log(`✅ ${classes.length} ClassArms seeded`)

  // 5. Create Subjects (based on provided result sheets)
  const subjects = [
    { name: 'English Language', code: 'ENG', levels: ['Primary', 'JSS'] },
    { name: 'Mathematics', code: 'MTH', levels: ['Primary', 'JSS'] },
    { name: 'Basic Science', code: 'BSC', levels: ['Primary', 'JSS'] },
    { name: 'Social Studies', code: 'SST', levels: ['Primary', 'JSS'] },
    { name: 'Health Education', code: 'HED', levels: ['Primary'] },
    { name: 'Agricultural Science', code: 'AGR', levels: ['Primary', 'JSS'] },
    { name: 'Quantitative Reasoning', code: 'QTR', levels: ['Primary'] },
    { name: 'Verbal Reasoning', code: 'VBR', levels: ['Primary'] },
    { name: 'Home Economics', code: 'HEC', levels: ['Primary', 'JSS'] },
    { name: 'Vocational Aptitude', code: 'VAP', levels: ['Primary'] },
    { name: 'Security Education', code: 'SEC', levels: ['Primary', 'JSS'] },
    { name: 'Christian Religious Knowledge', code: 'CRK', levels: ['Primary', 'JSS'] },
    { name: 'Civic Education', code: 'CVE', levels: ['Primary', 'JSS'] },
    { name: 'Physical Health Education', code: 'PHE', levels: ['Primary', 'JSS'] },
    { name: 'Computer Science', code: 'CSC', levels: ['Primary', 'JSS'] },
    { name: 'Cultural & Creative Art', code: 'CCA', levels: ['Primary', 'JSS'] },
    { name: 'Phonics', code: 'PHO', levels: ['Primary'] },
    { name: 'Hand Writing', code: 'HW', levels: ['Primary'] },
    // JSS specific:
    { name: 'Literature', code: 'LIT', levels: ['JSS'] },
    { name: 'Business Studies', code: 'BST', levels: ['JSS'] },
    { name: 'Basic Science & Technology', code: 'BSTC', levels: ['JSS'] },
    { name: 'Basic Technology', code: 'BTEC', levels: ['JSS'] },
    { name: 'Information Technology', code: 'IT', levels: ['JSS'] },
    { name: 'Prevocational Studies', code: 'PVS', levels: ['JSS'] },
    { name: 'National Value', code: 'NVL', levels: ['JSS'] },
  ]

  for (const s of subjects) {
    await prisma.subject.upsert({
      where: { code: s.code },
      update: {},
      create: { name: s.name, code: s.code, applicableLevels: s.levels },
    })
  }
  console.log(`✅ ${subjects.length} Subjects seeded`)

  console.log('✅ DB Seed complete!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
