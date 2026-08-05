# Hoja de ruta de desarrollo

Esta hoja de ruta ordena el trabajo pendiente necesario para preparar Sypec para su lanzamiento. Es un documento de planificación, no una especificación: cada cambio de implementación debe seguir definiendo sus criterios de aceptación y cumplir con los estándares del proyecto.

## Situación actual

La base de plataforma de la Fase 1 está completa. El repositorio utiliza Next.js 16, React 19, configuración plana de ESLint, Vitest 3 y Prisma 7 con PostgreSQL en Supabase mediante `@prisma/adapter-pg`. La línea base activa de migración es `20260805120000_postgresql_baseline` y el esquema de Supabase fue verificado como actualizado.

La aplicación ya permite explorar el catálogo, crear pedidos mediante el carrito a través de WhatsApp y acceder a un área básica de administración. Los precios continúan expresándose en guaraníes paraguayos enteros, y la lógica pura de dominio debe ubicarse en `src/features/` en lugar de los componentes de React.

## Principios de entrega

- Completar una unidad de trabajo verificable de forma independiente a la vez.
- Mantener la lógica pura de dominio separada de la interfaz de usuario y cubrirla con pruebas de Vitest.
- Tratar los cambios de base de datos, autenticación y configuración como sensibles para la seguridad.
- Actualizar la documentación destinada a usuarios y operaciones junto con el comportamiento que describe.
- No considerar los datos de catálogo del cliente como requisito previo para validar la infraestructura.

## Prioridades por fases

### Fase 1: Plataforma de datos completada

**Objetivo cumplido:** Sustituir la base SQLite de desarrollo por PostgreSQL en Supabase y preparar Prisma para el nuevo entorno de ejecución.

**Estado operativo:** El proyecto usa Supabase/PostgreSQL con Prisma 7. Cada entorno de despliegue aún debe aportar sus propias variables seguras; ninguna credencial debe estar en el repositorio ni en este documento.

**Unidades completadas:**

1. Se estableció PostgreSQL en Supabase y Prisma consulta la base activa.
2. Se actualizó Prisma 5 a Prisma 7 y se adoptó `@prisma/adapter-pg`.
3. Se reemplazó el historial SQLite por la línea base PostgreSQL `20260805120000_postgresql_baseline`.
4. Se resolvió la línea base como aplicada en Supabase y `prisma migrate status` reportó el esquema actualizado.
5. Se agregó validación de entorno al inicio y cabeceras de seguridad adecuadas para producción.
6. Se corrigió CI para que `npm ci` y `prisma generate` funcionen con URLs ficticias no secretas.

**Hito cumplido:** La aplicación compila, Prisma está validado contra PostgreSQL y CI pasa con la configuración actual.

### Fase 2: Modelo de dominio e integridad de pedidos

**Objetivo:** Modelar los datos de catálogo y pedidos necesarios para el negocio de suministros para la construcción.

**Dependencias:** La Fase 1 está completa. Cada despliegue debe configurar sus valores reales de entorno para base de datos, administración y WhatsApp. Los datos aprobados del cliente solo son necesarios antes de sustituir los datos de siembra de demostración.

**Unidades de trabajo:**

1. Agregar el esquema v2 para categorías planas, productos, imágenes, stock, precios promocionales y mayoristas, configuración del sitio y snapshots de pedidos.
2. Implementar y probar la precedencia del precio efectivo: promoción, luego precio mayorista aplicable y después precio base.
3. Agregar campos de dirección de entrega y referencia, snapshots de nombres de producto en los ítems del pedido y transiciones validadas de estado del pedido.
4. Reconstruir la siembra a partir de la configuración comercial, categorías, productos y precios aprobados cuando esos datos estén disponibles.

**Hito:** Los registros de productos y pedidos conservan la información vigente al momento del pedido, y el catálogo puede cargarse sin registros de demostración.

### Fase 3: Administración segura

**Objetivo:** Sustituir el flujo temporal de credenciales de administrador por un acceso auditable y revocable, y completar el flujo principal de administración.

**Dependencias:** La Fase 1 y el esquema de usuarios/sesiones de la Fase 2.

**Unidades de trabajo:**

1. Incorporar usuarios, roles, hash de contraseñas, sesiones respaldadas por base de datos, vencimiento y revocación.
2. Aplicar transaccionalmente el límite reducido de roles de administrador/editor en la capa de servicios.
3. Agregar administración protegida para productos, imágenes, pedidos, configuración del sitio y usuarios, con validación en los límites y errores accionables por `slug` duplicado.
4. Agregar limitación de tasa para el inicio de sesión y verificaciones explícitas de origen para cambios de estado sensibles.

**Hito:** Un administrador autorizado puede gestionar el estado del catálogo y los pedidos, mientras que las sesiones y los roles se aplican en cada solicitud protegida.

### Fase 4: Preparación operativa

**Objetivo:** Demostrar que la aplicación reforzada está preparada para datos reales de catálogo y el despliegue.

**Dependencias:** Las Fases 1 a 3, datos de siembra aprobados y una decisión sobre el nivel de servicio de Supabase adecuado para la disponibilidad esperada.

**Unidades de trabajo:**

1. Configurar el almacenamiento de imágenes de productos y las fuentes de imágenes permitidas sin exponer credenciales de almacenamiento al cliente.
2. Mover la configuración de contacto de WhatsApp a la configuración del sitio administrada por el servidor y verificar el flujo de mensajes de pedido.
3. Revisar los índices de la base de datos, la paginación, los estados vacíos o de error y el comportamiento de las migraciones en el despliegue.
4. Completar verificaciones manuales del flujo de catálogo a WhatsApp y de administración usando datos comerciales representativos.

**Hito:** La aplicación desplegada utiliza datos aprobados, protege las operaciones administrativas y completa el flujo de pedido de extremo a extremo.

## Expectativas de verificación

Cada unidad de trabajo debe contar con evidencia adecuada a su límite:

| Área de cambio                  | Evidencia requerida                                                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lógica pura y validación        | Primero una prueba que falle; luego cobertura de Vitest que pase para entradas normales, límite e inválidas                                       |
| Cambio en la aplicación         | `npm run format:check`, `npm run lint`, `npm test` y `npm run build` pasan                                                                        |
| Alcance de Prisma               | `npx prisma validate` pasa; para migraciones, `npx prisma migrate status` confirma el estado esperado contra PostgreSQL                           |
| Alcance de formato y lint       | `npm run format:check` y `npm run lint` pasan cuando incluyen los archivos modificados                                                            |
| Cambio de base de datos         | La migración se aplica a PostgreSQL, se verifica el comportamiento de siembra cuando corresponde y una consulta real de la aplicación tiene éxito |
| Autenticación o acción sensible | Se ejercitan autorización, validación, comportamiento de CSRF/origen y manejo de errores sin registrar secretos                                   |
| Flujo de usuario                | La QA manual cubre catálogo, carrito, pedido a WhatsApp y la ruta de administración afectada                                                      |

## Fuera de alcance

- Pagos en línea o procesamiento de checkout.
- Registro público de autoservicio.
- Jerarquía de categorías, salvo que los requisitos reales del catálogo la justifiquen.
- Un motor generalizado de niveles de precios más allá de las reglas acordadas de promoción y venta mayorista.
- Almacenamiento privado de imágenes de productos antes de que exista un requisito concreto de privacidad.
- Incorporar infraestructura externa de limitación de tasa salvo que el abuso observado lo requiera.

## Decisiones por resolver antes del trabajo dependiente

| Decisión                                                                    | Necesaria para                                                  |
| --------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Valores reales de entorno por despliegue                                    | Arranque validado de producción y conexión a Supabase           |
| Categorías, productos, precios, marcas y datos de contacto comercial        | Siembra de producción en la Fase 2                              |
| Regla mayorista y visibilidad pública del stock                             | Precios de productos y comportamiento del catálogo en la Fase 2 |
| Cantidad y fuente de imágenes de productos                                  | Flujo de imágenes en la Fase 4                                  |
| Formato de dirección de entrega y necesidades de referencia de licitaciones | Modelo de pedidos en la Fase 2                                  |

## Material de referencia

- [Contexto del proyecto](../CLAUDE.md)
- [Estándar de pruebas](standards/TESTING.md)
- [Estándar de seguridad](standards/SECURITY.md)
- [Estándar de documentación](standards/DOCUMENTATION.md)
