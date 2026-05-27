# IMPROVEMENTS.md

## Lo que hice

### Bug: CSV country codes
Los CSV de ejemplo traían códigos de país inválidos (`XXX`, `12`, `ZZ`) que se mostraban tal cual en la tabla. Agregué un set de 249 códigos ISO 3166-1 alpha-2 y validación tanto en el parser del frontend como en el endpoint de bulk import del backend. Si el código no es válido, el lead se marca como inválido con un error descriptivo.

### Bug: Email verification stalls
El workflow de verificación tenía un timeout de 1 segundo, pero la actividad mockeada de `jane.smith` tarda 20s. Lo subí a 30s y agregué retry policy con 3 intentos y exponential backoff.

### Feature: Nuevos campos
Agregadoos `phoneNumber`, `yearsInRole` y `linkedinUrl` al modelo de Prisma, migración hecha. Actualicé todos los endpoints del backend, el generador de mensajes, los tipos del frontend, el parser de CSV, la tabla de leads, el preview de importación y el modal de templates. Como los campos disponibles se muestran con flex-wrap pills, agregar más en el futuro no rompe el layout.

### Feature: Enrich phone
Implementé un workflow de Temporal que consulta 3 providers en secuencia:
1. Orion Connect (mejores datos, lento) → 15s timeout
2. Astra Dialer (peores datos, rápido) → 5s timeout  
3. Nimbus Lookup (nuevo) → 10s timeout

Cada actividad tiene retry con 3 intentos y exponential backoff. El workflow para en cuanto encuentra teléfono.

Creé una capa de abstracción en `providers/types.ts` para normalizar los distintos inputs/outputs de cada provider. También dejé preparado un rate limiter por provider para cuando activen los límites (por ahora está en 0 = ilimitado).

El endpoint `POST /leads/enrich-phone` saltea leads que ya tienen teléfono y usa `workflowId` determinístico por lead para garantizar idempotencia. En el frontend reemplacé el placeholder de "Guess Gender" por "Enrich Phone" con feedback detallado en el toast.

---

## Cosas que mejorar

| Tema | Qué vi |
|------|--------|
| **Cobertura de tests** | Solo hay tests en messageGenerator y csvParser. Faltan tests de integración en la API, tests de workflows y tests de componentes. |
| **Tipos duplicados** | Frontend y backend definen los mismos campos del lead por separado. Un package compartido evitaría que se desincronicen. |
| **Validación** | Los endpoints no sanitizan inputs (sin límites de longitud, sin escape de XSS). Las queries de Prisma no tienen paginación. |
| **Error boundary** | El frontend no tiene error boundary de React. Si un workflow falla, crashea la tabla entera. |
| **Secrets hardcodeados** | Las API keys de los providers están en texto plano en el código. Deberían ser variables de entorno. |
| **SQLite** | Está bien para desarrollo pero no escala. Tocaria planear migración a PostgreSQL. |
| **Sin CI/CD** | No hay pipeline de CI, no hay ESLint configurado en frontend, no hay Docker. |

---

## Qué haría ahora

**Prioridad alta**
- Mover API keys a variables de entorno
- Paginar `GET /leads`
- Agregar error boundary en frontend
- Configurar ESLint

**Prioridad media**
- Extraer tipos compartidos a un package del monorepo
- Tests de integración para los endpoints críticos (bulk import, enrich phone)
- Cambiar ejecución de workflows a fire-and-forget + polling
- Agregar campo `phoneEnrichmentStatus` para trackear el progreso

**Más adelante**
- Migrar a PostgreSQL
- Armar CI/CD con GitHub Actions
- Docker Compose para desarrollo local
- Circuit breaker para providers que fallen repetido
