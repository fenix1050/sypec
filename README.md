# Sypec

Reconstrucción con Next.js App Router para un catálogo con carrito, pedidos y panel administrativo enfocado en Paraguay.

## Tecnologías

- Next.js App Router, TypeScript, Tailwind CSS
- Prisma con SQLite para desarrollo local
- Zustand para el estado del carrito en el cliente
- Zod para validación de entradas
- Vitest para pruebas de formateo y lógica de pedidos

## Configuración

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run dev
```

## Verificación

```bash
npm run test
npm run build
```

## Administración

Define `ADMIN_USERNAME`, `ADMIN_PASSWORD` y `ADMIN_SESSION_SECRET` en `.env`, luego ingresa a `/admin/login`.

La autenticación se resuelve del lado del servidor y usa cookies. No se guarda ningún token administrativo en `localStorage`.

## Estándares de desarrollo

- [Testing](docs/standards/TESTING.md)
- [Security](docs/standards/SECURITY.md)
- [Documentation](docs/standards/DOCUMENTATION.md)

## Moneda de Paraguay

Los precios se muestran en guaraníes paraguayos con prefijo `Gs`, separador de miles con punto y sin centavos, por ejemplo `Gs 5.000.000`.
