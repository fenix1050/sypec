# Estado actual de Sypec

Sypec cuenta con una base funcional de catálogo y toma de pedidos preparada para configurar un despliegue con PostgreSQL en Supabase. Este documento describe el estado verificado del repositorio; la secuencia de trabajo futura, dependencias e hitos se mantiene en la [hoja de ruta](ROADMAP.md).

## Línea base verificada

| Área       | Estado actual                                                                                                        |
| ---------- | -------------------------------------------------------------------------------------------------------------------- |
| Aplicación | Next.js 16.3, React 19.2, TypeScript estricto, Tailwind y ESLint con configuración plana.                            |
| Datos      | Prisma 7.9 con `@prisma/adapter-pg` sobre PostgreSQL en Supabase.                                                    |
| Migración  | La línea base activa es `20260805120000_postgresql_baseline`; Supabase fue marcado como aplicado con Prisma Migrate. |
| Dominio    | Precios enteros en guaraníes; el formato visible es `Gs 5.000.000`.                                                  |
| Calidad    | Vitest ejecuta pruebas de lógica pura; no hay pruebas de interfaz, integración ni E2E configuradas.                  |
| Entrega    | CI y compilación de producción pasan con la configuración actual del repositorio.                                    |

## Trabajo completado

- Se actualizó la aplicación a Next.js 16, React 19 y ESLint 9 con configuración plana.
- Se configuró PostgreSQL en Supabase como base activa mediante Prisma 7 y `@prisma/adapter-pg`.
- Se sustituyó el historial SQLite por la línea base PostgreSQL `20260805120000_postgresql_baseline` y se resolvió como aplicada en Supabase después de validar `prisma migrate status`.
- Se agregó validación de entorno al inicio en `src/instrumentation.ts` y `src/lib/env/server.ts`.
- Se configuraron cabeceras de seguridad en `next.config.mjs` mediante `src/lib/security/headers.mjs`; `poweredByHeader` está desactivado y HSTS solo se emite en producción.
- Se corrigió CI para que `npm ci` pueda ejecutar `prisma generate` con `DATABASE_URL` y `DIRECT_URL` ficticias no secretas.
- Se estableció la estructura por dominios: la lógica pura reside en `src/features/` o `src/utils/`; las acciones de servidor y la infraestructura permanecen separadas.
- Se implementaron validaciones de entrada con Zod para productos y pedidos.
- Se agregaron pruebas automatizadas para formato de moneda, cálculos de carrito y pedido, y construcción del mensaje de WhatsApp.

## Checklist de preparación para producción

- [ ] Configurar en el entorno de despliegue `DATABASE_URL`, `DIRECT_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` y `NEXT_PUBLIC_WHATSAPP_PHONE`.
- [ ] Usar un `ADMIN_SESSION_SECRET` de al menos 32 caracteres y no registrar secretos en el repositorio.
- [ ] Confirmar que `NEXT_PUBLIC_WHATSAPP_PHONE` contenga solo 8 a 15 dígitos.
- [ ] Ejecutar `npx prisma migrate status` contra Supabase y confirmar que el esquema esté actualizado.
- [ ] Verificar `npm run format:check`, `npm run lint`, `npm test`, `npx prisma validate` y `npm run build` antes de desplegar cambios de aplicación.
- [ ] Confirmar que CI esté verde; la última referencia conocida es CI run #8 para `390fe7f ci: provide prisma database urls for install`.

## Capacidades disponibles

- Catálogo de productos activos con listado, detalle y precios en guaraníes.
- Carrito en el cliente con agregado, eliminación, ajuste de cantidades y cálculo de totales.
- Creación de pedidos: el servidor valida la entrada, vuelve a obtener los productos activos y calcula el importe con sus precios actuales antes de guardar el pedido y generar el enlace de WhatsApp.
- Acceso administrativo protegido mediante cookie `httpOnly` firmada y administración básica de productos: listado y creación.

## Restricciones y bloqueos técnicos

- El esquema actual no cubre todavía precios promocionales o mayoristas, stock, imágenes gestionadas, usuarios, roles, sesiones persistentes ni snapshots completos del pedido.
- La autenticación administrativa actual depende de credenciales de entorno y una sesión HMAC sin persistencia ni revocación; no equivale al modelo de acceso auditable previsto para producción.
- La configuración de WhatsApp aún se resuelve desde el entorno, no desde configuración administrada del sitio.
- La cobertura automatizada se limita a lógica pura. La calidad de flujos de interfaz, integración de datos y recorrido completo requiere QA manual hasta que se incorpore una estrategia de pruebas adicional.
- El contexto del proyecto menciona cambios SDD activos, pero el repositorio no contiene actualmente directorios bajo `openspec/changes/`; cualquier trabajo dependiente debe confirmar su artefacto de cambio antes de empezar.

## Requisitos y decisiones pendientes

Las siguientes entradas son necesarias antes de completar trabajo dependiente. El detalle de sus fases está en la [hoja de ruta](ROADMAP.md#decisiones-por-resolver-antes-del-trabajo-dependiente).

- Entregar categorías, productos, precios, marcas y datos de contacto comercial aprobados.
- Acordar la regla de venta mayorista y la visibilidad pública del stock.
- Definir cantidad y origen de imágenes de productos.
- Confirmar el formato de dirección de entrega y las referencias requeridas para licitaciones.

## Estado del flujo de desarrollo

- La norma vigente exige TDD para nueva lógica pura y usa `npm test` como puerta mínima.
- Antes de integrar cambios de aplicación, el estándar requiere `npm run format:check`, `npm run lint`, `npm test`, `npx prisma validate` cuando toque el modelo de datos o cliente Prisma, y `npm run build`; los cambios de interfaz también requieren QA manual.
- Los cambios sensibles de datos, autenticación o configuración deben seguir los controles descritos en el [estándar de seguridad](standards/SECURITY.md).
- La arquitectura, la convención de precios y la organización de código se detallan en el [contexto del proyecto](../CLAUDE.md).

## Última verificación

Verificada el 5 de agosto de 2026 sobre el árbol de trabajo actual:

| Comando                     | Resultado                                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| CI run #8                   | Aprobado para `390fe7f ci: provide prisma database urls for install`.                                                                |
| `npm test`                  | 4 archivos y 9 pruebas aprobadas.                                                                                                    |
| `npx prisma validate`       | Esquema Prisma válido.                                                                                                               |
| `npm run lint`              | Finalizó sin errores.                                                                                                                |
| `npm run build`             | Compilación de producción de Next.js finalizada correctamente; se generaron las rutas de catálogo, carrito, pedido y administración. |
| `npx prisma migrate status` | Supabase reportó el esquema de base de datos actualizado después de resolver la línea base PostgreSQL como aplicada.                 |

## Dónde continuar

- Consultar la [hoja de ruta](ROADMAP.md) para priorización, fases e hitos.
- Consultar el [estándar de pruebas](standards/TESTING.md) y el [estándar de documentación](standards/DOCUMENTATION.md) antes de modificar comportamiento o documentación.
- Confirmar las decisiones comerciales y de plataforma pendientes antes de iniciar una fase que dependa de ellas.
