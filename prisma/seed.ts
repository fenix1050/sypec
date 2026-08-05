import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()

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
        price: 2850000,
        categoryId: climatizacion.id,
      },
      {
        name: 'Aire acondicionado split 24.000 BTU',
        slug: 'aire-split-24000-btu',
        description: 'Mayor capacidad para salones, locales comerciales y espacios amplios.',
        price: 5200000,
        categoryId: climatizacion.id,
      },
      {
        name: 'Freezer horizontal 420 litros',
        slug: 'freezer-horizontal-420-litros',
        description: 'Freezer robusto para comercios, despensas y almacenamiento familiar.',
        price: 3850000,
        categoryId: refrigeracion.id,
      },
      {
        name: 'Kit instalación split',
        slug: 'kit-instalacion-split',
        description: 'Caños de cobre, aislación y accesorios básicos para instalación.',
        price: 450000,
        categoryId: herramientas.id,
      },
      {
        name: 'Manifold refrigeración R410A',
        slug: 'manifold-refrigeracion-r410a',
        description: 'Herramienta de medición para diagnóstico e instalación profesional.',
        price: 690000,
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
