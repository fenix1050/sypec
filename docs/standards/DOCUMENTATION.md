# Estándar de documentación (Sypec)

## Principio

**La documentación es parte del código.** Todo cambio que afecte el comportamiento, la arquitectura, la seguridad o el flujo de trabajo debe actualizar el documento correspondiente en el mismo cambio. La documentación debe mantenerse cerca del código que describe.

## Fuente única de verdad

- `CLAUDE.md` / `AGENTS.md` — contexto operativo (resumen, enlaces).
- `README.md` — punto de entrada para las personas (configuración, verificación, administración).
- `docs/standards/` — políticas (pruebas, seguridad, documentación).
- `openspec/changes/<change>/` — artefactos SDD por cambio (propuesta, especificación, diseño, tareas, informes).
- `openspec/specs/` — especificaciones de capacidades aplicadas (fuente de verdad de los requisitos).
- Enlazar en lugar de copiar: `CLAUDE.md` hace referencia a los estándares; `README.md` hace referencia a los estándares; no duplicar contenido.

## Qué documento actualizar (tipo de cambio → documento)

| Tipo de cambio                       | Documento que se debe actualizar                                                                                                  |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Funcionalidad o comportamiento nuevo | Especificación del cambio + README si es visible para usuarios; elementos pendientes de `CLAUDE.md` si afecta el flujo de trabajo |
| Arquitectura o estructura            | Diseño de `openspec` + registro de decisiones (abajo) + sección de estructura de `CLAUDE.md`                                      |
| Cambio de seguridad                  | `docs/standards/SECURITY.md` + elementos pendientes de `CLAUDE.md`                                                                |
| Cambio de pruebas o calidad          | `docs/standards/TESTING.md` + CI/documentación según sea necesario                                                                |
| Dependencia, herramienta o SDK       | Tabla de tecnología de `CLAUDE.md` + README si corresponde                                                                        |
| Entorno o despliegue                 | README + `.env.example`                                                                                                           |
| Regla de negocio                     | Especificación del cambio + documento pertinente de la funcionalidad                                                              |

## Flujo obligatorio de actualización (6 pasos)

1. Identificar los documentos afectados a partir de la tabla anterior.
2. Actualizar los documentos en el MISMO cambio/commit que el código.
3. Mantener los diffs enfocados: solo las secciones modificadas.
4. Actualizar las referencias cruzadas (enlaces de `CLAUDE.md` y README).
5. Registrar las decisiones en el registro de decisiones si son de nivel arquitectónico o de seguridad.
6. Verificar que ningún documento haga referencia a una ruta o comportamiento eliminado o renombrado.

## Registro de decisiones

Las decisiones de arquitectura y seguridad se registran en `docs/DECISIONS.md` (crearlo cuando sea necesario por primera vez). Formato:

```markdown
### YYYY-MM-DD — Title

**Motivación**: motivo de esta decisión
**Decisión**: alternativa elegida
**Impacto**: qué afecta (código, operaciones, seguridad)
**Alternativas**: opciones consideradas y motivo de descarte
```

## Lista de verificación de documentación

- [ ] Todo comportamiento modificado está reflejado en la documentación.
- [ ] No hay enlaces rotos (las rutas existen).
- [ ] `CLAUDE.md`/`AGENTS.md` siguen coincidiendo con el estado del repositorio (scripts, entorno, estructura).
- [ ] Los estándares se referencian, no se duplican.
- [ ] Las decisiones se registran cuando son de nivel arquitectónico o de seguridad.

## Definición de terminado (documentación)

- [ ] Todo cambio de comportamiento público cuenta con cobertura documental.
- [ ] Las referencias cruzadas están verificadas.
- [ ] No hay fuentes de verdad duplicadas.
