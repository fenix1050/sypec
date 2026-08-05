# Estándar de seguridad (Sypec)

## Principios

- **Nunca confiar en el frontend**: validar cada entrada en el límite con Zod (acciones de servidor, rutas de API, parámetros de consulta, cuerpo y encabezados).
- **Seguridad desde el diseño** (enfoque OWASP Top 10): mínimo privilegio, defensa en profundidad y denegar ante fallos.
- **Secretos**: nunca en el código, nunca en registros, nunca en bundles de cliente.

## Modelo de autenticación actual (administración)

- Sesión del lado del servidor mediante cookie `httpOnly` (firmada con HMAC). Ningún token de administración en `localStorage`.
- Credenciales provenientes del entorno: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`.
- CSRF: verificaciones de origen/referer en acciones de servidor que cambian el estado.
- Protección contra ataques de temporización: respuesta uniforme para usuarios desconocidos (comparación de hash ficticia).
- Está prevista la limitación de tasa de inicio de sesión (llega con `sypec-foundations`).

> En transición: `sypec-foundations` reemplaza esto con sesiones respaldadas por base de datos (argon2id), limitación de tasa de inicio de sesión y aplicación de roles (límite de ADMIN/EDITOR).

## Manejo de secretos

- `.env` está en gitignore; confirmar únicamente `.env.example` con marcadores de posición.
- **Fallo rápido al iniciar**: validar las variables de entorno obligatorias (URL de base de datos, secreto de administración) antes de atender solicitudes; fallar durante el inicio, no a mitad de una solicitud.
- Nunca registrar contraseñas, tokens, cookies ni el `DATABASE_URL` completo (puede contener credenciales).
- `ADMIN_SESSION_SECRET` debe ser un valor aleatorio largo (>= 32 caracteres).

## Datos (en transición)

> En transición: llega con `sypec-foundations` (Supabase PostgreSQL).

- RLS habilitado con **denegar por defecto** en tablas críticas; el backend usa únicamente la clave de servicio.
- No usar cliente de Supabase en el frontend; todo acceso a datos se realiza mediante código de servidor.
- SQL siempre parametrizado (sentencias preparadas de Prisma / consultas parametrizadas).
- Nunca exponer a los clientes IDs internos ni detalles del esquema más allá de lo necesario.

## Validación de entradas

- Todos los esquemas de Zod se encuentran en `src/lib/validations/`; aplicarlos en el límite (acciones de servidor, controladores de rutas).
- Rechazar claves desconocidas y exigir tipos, rangos y formatos.
- Precios: solo enteros (guaraníes), no usar dinero de punto flotante.

## Manejo de errores

- Nunca filtrar trazas de pila, SQL, rutas de archivos ni errores internos a los clientes.
- Devolver mensajes genéricos y traducidos para los usuarios; registrar detalles únicamente del lado del servidor (y sanitizados).

## Lista de verificación de seguridad para PR

- [ ] No hay secretos confirmados (buscar valores de entorno, tokens y claves).
- [ ] Las nuevas entradas se validan con Zod en el límite.
- [ ] No usar `localStorage` para tokens; usar cookies `httpOnly` para sesiones.
- [ ] Las acciones que cambian el estado verifican autenticación + origen de CSRF.
- [ ] No hay datos sensibles en registros ni respuestas de error.
- [ ] No hay dependencias vulnerables nuevas (`npm audit` limpio para vulnerabilidades críticas o altas).
