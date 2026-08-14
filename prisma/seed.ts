import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import { hashPassword, shouldBootstrapAdmin } from '../src/features/admin/auth/password'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } })
  const username = process.env.ADMIN_USERNAME
  const password = process.env.ADMIN_PASSWORD
  if (shouldBootstrapAdmin(adminCount) && username && password) {
    await prisma.user.create({
      data: {
        username,
        passwordHash: await hashPassword(password),
        displayName: 'Administrator',
        role: 'ADMIN',
      },
    })
  }

  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.productImage.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.siteSetting.deleteMany()

  await prisma.siteSetting.create({
    data: {
      businessName: 'Sypec',
      whatsappPhone: process.env.NEXT_PUBLIC_WHATSAPP_PHONE ?? '',
    },
  })

  const categories = await Promise.all([
    prisma.category.create({ data: { name: 'Climatización', slug: 'climatizacion' } }),
    prisma.category.create({ data: { name: 'Refrigeración', slug: 'refrigeracion' } }),
    prisma.category.create({ data: { name: 'Herramientas', slug: 'herramientas' } }),
  ])

  const [climatizacion, refrigeracion, herramientas] = categories

  await prisma.product.createMany({
    data: [
      {
        name: 'Aire acondicionado split 12.000 BTU',
        slug: 'aire-split-12000-btu',
        description: 'Equipo frío/calor eficiente para dormitorios y oficinas pequeñas.',
        basePrice: 2850000,
        stock: 8,
        categoryId: climatizacion.id,
      },
      {
        name: 'Aire acondicionado split 24.000 BTU',
        slug: 'aire-split-24000-btu',
        description: 'Mayor capacidad para salones, locales comerciales y espacios amplios.',
        basePrice: 5200000,
        stock: 5,
        categoryId: climatizacion.id,
      },
      {
        name: 'Freezer horizontal 420 litros',
        slug: 'freezer-horizontal-420-litros',
        description: 'Freezer robusto para comercios, despensas y almacenamiento familiar.',
        basePrice: 3850000,
        stock: 6,
        categoryId: refrigeracion.id,
      },
      {
        name: 'Kit instalación split',
        slug: 'kit-instalacion-split',
        description: 'Caños de cobre, aislación y accesorios básicos para instalación.',
        basePrice: 450000,
        wholesalePrice: 410000,
        wholesaleMinQuantity: 5,
        stock: 25,
        categoryId: herramientas.id,
      },
      {
        name: 'Manifold refrigeración R410A',
        slug: 'manifold-refrigeracion-r410a',
        description: 'Herramienta de medición para diagnóstico e instalación profesional.',
        basePrice: 690000,
        stock: 12,
        categoryId: herramientas.id,
      },
    ],
  })
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
