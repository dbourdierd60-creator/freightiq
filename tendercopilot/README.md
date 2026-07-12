# TenderCopilot AI

Copiloto de licitaciones: sube un pliego y sus documentos de soporte, y la plataforma extrae los
datos clave, verifica el cumplimiento documental contra los requisitos del pliego, calcula
escenarios de costeo, y genera borradores de resumen ejecutivo / carta de presentación.

Este es un **slice delgado de extremo a extremo**, no la plataforma de 10 módulos completa descrita
en la especificación original. Se construyó así deliberadamente: mejor un flujo real que funciona
de punta a punta que diez módulos a medio hacer. Ver "Qué falta" abajo.

Vive junto a `App.js` (FreightIQ) en este mismo repositorio, como una aplicación independiente con
su propio backend y frontend.

## Qué incluye

| Módulo del spec original | Estado | Dónde |
|---|---|---|
| A — Analizador del Pliego | ✅ Implementado (extracción vía Claude, tool calling) | `backend/src/services/anthropic.js` → `analyzePliego` |
| B — Verificador Documental | ✅ Implementado (compara requisitos vs. documentos cargados) | `analyzePliego` → `checkCompliance` |
| E — Costeo | ✅ Implementado (aritmética pura, 3 escenarios) | `backend/src/services/costing.js` |
| F — Generador Automático | ⚠️ Parcial — solo resumen ejecutivo + carta de presentación, marca `[PENDIENTE: ...]` en campos sin dato | `generateDrafts` |
| G — Gestor de Tareas | ⚠️ Parcial — tareas derivadas automáticamente de brechas de cumplimiento, sin asignación de responsable/fecha | `store.js` → `deriveTasks` |
| H — Dashboard Ejecutivo | ⚠️ Parcial — % cumplimiento, requisitos críticos, días restantes, estado general | `store.js` → `computeDashboard` |
| I — Historial | ⚠️ Parcial — lista de licitaciones procesadas, **en memoria** (se pierde al reiniciar el backend) | `store.js` |
| J — Recomendación | ✅ Implementado como parte de la respuesta de Cumplimiento; nunca recomienda "Participar" si hay un requisito de criticidad Alta en "No encontrado" | `checkCompliance` |
| C — Revisión de Calidad | ❌ No implementado | — |
| D — Comparación Técnica | ❌ No implementado | — |
| Detección de oportunidades / scraping de portales | ❌ No implementado | — |
| OCR de escaneos e imágenes | ❌ No implementado — PNG/JPG se rechazan explícitamente con un mensaje claro | `documentParser.js` |

Formatos de documento soportados hoy: **PDF, DOCX, TXT**. Word antiguo (.doc), Excel, ZIP,
correos exportados e imágenes escaneadas no están soportados todavía.

Principio del spec original que sí se preserva en el código: **nunca inventar datos**. Cada campo
extraído del pliego lleva una etiqueta de origen (`encontrado` / `inferido` / `estimado` /
`pendiente`) que se le pide explícitamente al modelo y se muestra en la UI. El generador de
borradores usa marcadores `[PENDIENTE: ...]` en vez de rellenar huecos con datos plausibles.

## Arquitectura

```
tendercopilot/
├── backend/    Express API — parseo de documentos, llamadas a Claude, costeo, store en memoria
└── frontend/   React (Vite) — upload, dashboard, pestañas por módulo
```

El store de licitaciones es un `Map` en memoria (`backend/src/services/store.js`). Es intencional
para este slice: cambiar a una base de datos real no debería requerir tocar las rutas ni el
frontend, solo esa capa.

## Cómo correrlo

### Backend

```bash
cd tendercopilot/backend
cp .env.example .env   # agrega tu ANTHROPIC_API_KEY
npm install
npm run dev             # http://localhost:3002
```

Sin `ANTHROPIC_API_KEY` configurada, el servidor arranca igual — solo los endpoints `/analyze`,
`/compliance` y `/drafts` (los que llaman a Claude) devuelven error. Subida de documentos e
Historial funcionan sin la clave.

### Frontend

```bash
cd tendercopilot/frontend
cp .env.example .env    # ajusta VITE_API_URL si el backend no corre en localhost:3002
npm install
npm run dev              # http://localhost:5174
```

## Verificación realizada

- `npm run build` del frontend compila sin errores.
- Flujo end-to-end probado con Playwright contra ambos servidores corriendo: crear licitación →
  subir pliego → intentar analizar (falla con mensaje claro sin API key, que es el comportamiento
  esperado) → subir documento de soporte → calcular escenarios de costeo (verificado que los
  números coinciden con el cálculo manual) → volver al historial y confirmar que la licitación
  aparece.
- Las llamadas a Claude (extracción, cumplimiento, generación de borradores) **no se probaron con
  una clave real** — esta sesión no tenía una `ANTHROPIC_API_KEY` disponible. La construcción de
  las llamadas (tool schemas, prompts, parsing de `tool_use`) está revisada pero no ejecutada
  contra la API real. Recomendado probar esto con tu propia clave antes de confiar en producción.

## Qué falta para acercarse al spec completo

- Persistencia real (Postgres/SQLite) en vez del store en memoria.
- OCR para escaneos/imágenes (Módulo faltante en `documentParser.js`).
- Módulo C (revisión de calidad: firmas, sellos, vencimientos, páginas faltantes) — requiere
  parseo visual/estructural más profundo que extracción de texto plano.
- Módulo D (comparación técnica ficha vs. pliego) — requiere lógica de matching de
  especificaciones, no solo extracción.
- Detección automática de oportunidades (scraping de portales de licitación).
- Autenticación multi-usuario / multi-empresa.
