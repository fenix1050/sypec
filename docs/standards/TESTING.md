# Estándar de pruebas (Sypec)

## Filosofía

Prevención > automatización > repetibilidad. Las pruebas demuestran el comportamiento, no la implementación. Sypec aplica **TDD estricto**: primero se escribe la prueba que falla y luego se implementa. La condición de aprobación es `npm test` (Vitest, entorno de Node, `tests/**/*.test.ts`).

## Alcance de las pruebas

- Solo lógica pura: cálculos, formateadores, constructores de mensajes y validaciones (esquemas de Zod), en los módulos de `src/features/{domain}/` y `src/utils/`.
- Los componentes de UI NO se prueban de forma unitaria en este repositorio (no hay `jsdom` configurado). Mantener la lógica fuera de los componentes para que siga siendo comprobable.
- Integración/E2E: no está configurado. Usar `npm run build` + QA manual para la estructura base de la aplicación.

## Lista de verificación obligatoria antes del cambio

- [ ] Leer la especificación, el diseño y las tareas del cambio (`openspec/changes/`) antes de programar.
- [ ] Ejecutar la línea base: `npm test` debe estar en verde antes de comenzar.
- [ ] Escribir primero la prueba que falla para el nuevo comportamiento (rojo) y luego implementar (verde).

## Lista de verificación obligatoria después del cambio

- [ ] `npm test` pasa.
- [ ] `npm run build` pasa.
- [ ] `npx tsc --noEmit` pasa (verificación de tipos).
- [ ] No quedan registros de depuración, `console.log` ni código comentado.
- [ ] La nueva lógica pura cuenta con pruebas que cubren entradas normales, límite e inválidas.

## Guía de QA manual

### Flujo principal

- Completar los flujos principales: explorar el catálogo → detalle de producto → agregar al carrito → crear pedido → mensaje de WhatsApp.

### Casos límite

- Precios mínimos y máximos (0, negativos, muy grandes), carrito vacío, lista de productos vacía, campos ausentes, entradas `null`/`undefined`, caracteres especiales en nombres o descripciones y cadenas muy largas.

### Casos inválidos

- Cantidades inválidas o negativas, `slug` mal formados, `slug` de producto desconocidos y payloads de Zod inválidos → se esperan errores de validación, no fallos inesperados.

### Verificación por capa

| Capa                   | Verificar                                                                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------- |
| Lógica pura            | Pruebas unitarias + casos límite e inválidos                                                       |
| Estados de UI          | Estados de carga, error y vacío en cada página de lista o detalle                                  |
| Acciones de servidor   | Autenticación aplicada, Zod rechaza entradas incorrectas, sin filtraciones de datos                |
| Base de datos (Prisma) | Las migraciones se aplican, el seed se ejecuta y las consultas devuelven las estructuras esperadas |
| Rendimiento            | Sin N+1, índices en columnas de uso frecuente y paginación en listas                               |

## Definición de terminado

- [ ] Pruebas escritas primero (rojo → verde) para toda lógica pura nueva.
- [ ] `npm test`, `npm run build` y `npx tsc --noEmit` pasan.
- [ ] QA manual: se ejercitaron el flujo principal y los casos límite e inválidos.
- [ ] No hay regresiones en las pruebas existentes.
- [ ] No hay artefactos de depuración ni código muerto.
