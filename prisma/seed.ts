import { PrismaClient } from '../app/generated/prisma'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 12)

  await prisma.user.upsert({
    where: { email: 'admin@blog.local' },
    update: {},
    create: {
      email: 'admin@blog.local',
      password: hashedPassword,
      name: 'Автор',
    },
  })

  const categories = [
    { name: 'Технології', slug: 'tech' },
    { name: 'Подкасти', slug: 'podcasts' },
    { name: 'Нотатки', slug: 'notes' },
  ]

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    })
  }

  console.log('Seed completed. Login: admin@blog.local / admin123')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
