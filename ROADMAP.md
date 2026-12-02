# SprintFounders — Hoja de ruta

_Proyecto propio para aprender y como pieza de portfolio. Sin fechas de entrega ni hackathon._
_Actualizado: 2 dic 2026._

## 0. Cómo retomarlo

**Estado:** `main` tiene la app original tras la limpieza del 4 nov. La idea del "comité escéptico"
dentro de Confluence y Jira es otro proyecto aparte (Precedent); este es la app web para founders y no
depende de él.

**Arrancar en local**

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt -c constraints.txt
uvicorn main:app --reload --port 8000
```

```bash
cd frontend
npm install
npm run dev
```

**Variables de entorno**
- `backend/.env`: `GEMINI_API_KEY` (obligatoria, crea una nueva en Google AI Studio: las antiguas se
  revocaron), `JWT_SECRET`, `DEV_MODE=true` para trabajar sin Supabase (usa SQLite: `sprint_founders.db`).
  Opcionales: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `DATABASE_URL`.
- `frontend/.env.local`: `NEXT_PUBLIC_API_URL=http://localhost:8000`, y si usas Supabase,
  `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Nunca subas `.env`: está en `.gitignore`. El historial antiguo tuvo claves; ya están revocadas.

**Tests** (26 en verde el 2 dic, con Python 3.13): instalar `pytest pytest-asyncio` en el venv y ejecutar
cada fichero por separado (`test_main.py` rompe la ejecución conjunta, ver Fase 1):

```bash
cd backend
export JWT_SECRET=test-secret GEMINI_API_KEY=test DEV_MODE=true
for f in tests/test_*.py; do python -m pytest -q "$f"; done
```

**Siguiente paso:** Fase 1 (recortar el producto y partir los ficheros gigantes).

## 1. Objetivo

Que alguien que mira el repo durante cinco minutos (una empresa, un cliente) vea tres cosas:
1. **Un producto que funciona**, con una demo en vivo que se puede probar sin registrarse.
2. **Código que se puede mantener**: módulos pequeños, tipado, tests y CI en verde.
3. **Criterio**: decisiones explicadas en el README (qué se recortó y por qué, cómo se controla el coste
   de la IA, dónde decide el humano).

Y por el camino, aprender bien: Next.js (App Router), FastAPI, diseño de agentes con salida
estructurada, tests en los dos lados, despliegue gratuito.

## 2. Diagnóstico

**Qué es hoy:** una plataforma Next.js 16 + FastAPI con una cadena de agentes sobre Gemini 2.5 Flash
(Market Research → Architect → UI/UX → CFO → VC/Pivot → Builder con sandbox E2B → Debugger), con
fases bloqueadas ("phase gating"), versiones de la idea y exportación a Markdown (`ai-context.md`).

**Qué tiene valor real**
- Los *prompts* de los agentes: críticos, estructurados, con salida tipada (Pydantic) y validación
  (`core/validator.py`). El de Market Research ("VANCE") es muy bueno.
- El flujo por fases con validación del usuario entre etapas: el humano decide en cada paso.
- El VC "abogado del diablo" + Pivot: lo que lo diferencia de los validadores de ideas complacientes.
- Exportar un `ai-context.md` para que un agente de código construya el MVP.

**Qué no lo tiene (o es demasiado caro de mantener)**
- *Builder + Debugger + E2B*: ~1.400 líneas frágiles que compiten con Lovable, Bolt, v0… y dependen de
  un sandbox de pago.
- Ficheros gigantes (`workspace/[id]/page.tsx` ~2.000 líneas, `SprintBoard.tsx`).
- El README ("somos un equipo humano") no coincide con el producto (agentes de IA).

**Producto:** "un comité de agentes escépticos que pone a prueba tu idea de startup antes de que gastes
un euro", no "te construimos la startup".

## 3. Hecho (limpieza del 4 nov)

- Eliminados ~20 scripts sueltos (`fix_*.py`, `recover_functions.py`, `context_fn.txt`, `test*.js`…),
  `package.json`/`requirements.txt` raíz obsoletos (Next 14), y `.db`/logs versionados.
- Eliminado código muerto del backend: `api/v1/` (≈2.000 líneas, no se montaba en `main.py`),
  `sandbox_sim/`, `orchestrator.py`, `guardrail.py`, `sandbox_adaptor.py`, `core/security.py` (sin uso y roto).
- **El backend no arrancaba** sin Supabase configurado → el cliente Supabase ahora es opcional (SQLite en local).
- `requirements.txt`: añadidas dependencias que se usaban sin declarar (`PyJWT`, `tenacity`,
  `langchain-google-genai`), quitadas las que ya no se usan; arreglado un salto de línea que lo rompía.
- **Reintentos LLM**: `generate_content_with_retry` envuelve todas las llamadas a Gemini y reintenta
  solo 5xx/429/red (no claves inválidas ni 400).
- `Dockerfile` apuntaba a rutas inexistentes; corregido.
- Tests: 26/26 pasan ejecutando cada fichero por separado.

## 4. Plan

Sin fechas: cada fase deja el proyecto mejor que antes y se puede enseñar tal cual.

### Fase 1 — Recortar y ordenar
- [ ] Quitar Builder, Debugger y E2B (`E2BTerminal`, `MVPBuilderView`, `FileTree`, endpoints `/build*`,
  `/fix`). Sustituir por "Exportar `ai-context.md` para Claude Code / Cursor / Lovable".
- [ ] Decidir si Architect y UI/UX se mantienen o se fusionan en un único "Blueprint" ligero.
- [ ] Partir `frontend/app/workspace/[id]/page.tsx` y `SprintBoard.tsx` en componentes pequeños.
- [ ] Unificar las llamadas a Gemini: VC y Pivot usan LangChain, el resto el SDK nativo → todo SDK nativo.
  Quitar LangGraph si no hay grafo.
- [ ] Arreglar `tests/test_main.py` para que todos los tests corran juntos.
- [ ] Cerrar o borrar las ramas y PRs antiguas de Jules.

### Fase 2 — Calidad que se ve
- [ ] CI en GitHub Actions: tests del backend, lint y build del frontend.
- [ ] Tests del frontend en las piezas con lógica (Jest ya está configurado).
- [ ] Errores visibles y comprensibles en la UI cuando falla un agente.
- [ ] `ruff` + `mypy` en el backend, `eslint` + `tsc` estrictos en el frontend.

### Fase 3 — Lo que hace bueno al producto
- [ ] **El humano rebate, no solo acepta**: tras Market Research, el founder marca cada supuesto clave
  (cliente, tamaño de mercado, competidores) como de acuerdo / en desacuerdo con un motivo; los agentes
  siguientes reciben esas objeciones. Igual tras el veredicto del VC.
- [ ] **Fuentes verificables**: *grounding* con Google Search en Market Research y enlaces por
  afirmación (comprobar límites del free tier).
- [ ] **Coste a la vista**: registrar llamadas y tokens por ejecución y mostrarlo en la UI.
- [ ] **Modo demo sin registro** con una idea de ejemplo ya analizada.

### Fase 4 — Publicarlo
- [ ] Desplegar gratis: frontend en Vercel, backend en Render o Fly, Supabase free.
- [ ] README nuevo en inglés: qué hace, captura o GIF, enlace a la demo, arquitectura, decisiones y
  cómo arrancarlo.
- [ ] Vídeo corto (1–2 min) de una ejecución completa para enlazar desde el portfolio y LinkedIn.

## 5. Después

Enseñarlo a 5–10 founders reales y apuntar qué usan y qué no. Lo que aprendas va al README como
"lecciones": eso pesa tanto en un portfolio como el código.
