# SprintFounders — Hoja de ruta de recuperación

_Revisión: 4 nov 2026. Rama de trabajo: `revival/cleanup`._

## 0. Estado y cómo retomarlo (2 dic 2026)

**Dónde está:** el repo vuelve al estado del 4 nov, tras la limpieza (commit `87f2517`), en la rama
`revival/restore`. La idea del "comité escéptico" se llevó a un producto aparte (Precedent, en su propio
repo); este proyecto es la app web original y no depende de él.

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

**Hackathon HETIC (§2):** cierra el **18 dic 2026**. Sigue bloqueado por los requisitos (estudiante
matriculado y equipo de 2 a 4). Si no se cumplen, el plan de §4 sigue valiendo como mejora de portfolio.

**Siguiente paso:** Fase 0 y Fase 1 de §4 (recortar Builder/Debugger/E2B y partir los ficheros gigantes).

## 1. Diagnóstico

**Qué es hoy:** una plataforma Next.js 16 + FastAPI con una cadena de agentes sobre Gemini 2.5 Flash
(Market Research → Architect → UI/UX → CFO → VC/Pivot → Builder con sandbox E2B → Debugger), con
fases bloqueadas ("phase gating"), versiones de la idea y exportación a Markdown (`ai-context.md`).

**Qué tiene valor real**
- Los *prompts* de los agentes son lo mejor del proyecto: críticos, estructurados, con salida tipada
  (Pydantic) y validación (`core/validator.py`). El de Market Research ("VANCE") es muy bueno.
- El flujo por fases con validación del usuario entre etapas: es exactamente un **human checkpoint**.
- El VC "abogado del diablo" + Pivot: diferenciador frente a los típicos validadores de ideas complacientes.
- Exportar un `ai-context.md` para que otro agente de código construya el MVP.

**Qué no lo tiene (o es demasiado caro de mantener)**
- *Builder + Debugger + E2B*: ~1.400 líneas frágiles que compiten con Lovable, Bolt, v0… y además
  dependen de un sandbox de pago. No es tu ventaja.
- Mucho código muerto (ya eliminado, ver §3).
- El posicionamiento del README ("somos un equipo humano") no coincide con el producto (agentes de IA).

**Veredicto:** merece la pena recuperarlo, **recortado**. El producto bueno es
"un comité de agentes escépticos que estresa tu idea antes de que gastes un euro", no "te construimos la startup".

## 2. Hackathon objetivo

### ⭐ AI Agents for Founders Challenge — HETIC 2026 (Devpost)
<https://ai-agents-founders-hetic-26.devpost.com/>

| | |
|---|---|
| Envíos | 16 nov 2026 09:00 → **18 dic 2026 17:00 (CET)** |
| Quién | **Estudiantes de educación superior, 18+, equipos de 2 a 4** |
| Premios | 600 € / 250 € / 150 € (premio "Critical Thinking by Design") |
| Reglas clave | Solo modelos gratuitos (open-weight o *free tier*), ≥1 human checkpoint, mostrar razonamiento/fuentes |

Encaja casi al 100 %: el tema es literalmente "agentes que ahorran tiempo a founders en investigación de
mercado / preparación de inversores, con el humano decidiendo". Gemini Flash en *free tier* cumple la política.

⚠️ **Bloqueante:** necesitas estar matriculado y tener al menos 1 compañero. Verifícalo antes de invertir tiempo.

Criterios de jurado y cómo los atacamos:
- **Business value & time saved (25 %)**: Time-Saved Report (research de mercado manual ~6–10 h → ~15 min + revisión).
- **Human judgment (20 %)**: checkpoints explícitos donde el founder *rebate* supuestos (no solo "Aceptar").
- **Reliability (20 %)**: reintentos (hecho), validación de salida, manejo de errores visible.
- **Frugality (15 %)**: Gemini Flash free tier, contar llamadas/tokens por ejecución, sin E2B.
- **UX (10 %)** y **Docs/Responsible AI (10 %)**: README nuevo, diagrama, disclosure.

Alternativa descartada: *Vultr Agent Rush* (lablab.ai) — cierra el 8 nov y exige desplegar en Vultr.

## 3. Hecho en esta revisión (`revival/cleanup`)

- Eliminados ~20 scripts sueltos (`fix_*.py`, `recover_functions.py`, `context_fn.txt`, `test*.js`…),
  `package.json`/`requirements.txt` raíz obsoletos (Next 14), y `.db`/logs versionados.
- Eliminado código muerto del backend: `api/v1/` (≈2.000 líneas, no se montaba en `main.py`),
  `sandbox_sim/`, `orchestrator.py`, `guardrail.py`, `sandbox_adaptor.py`, `core/security.py` (sin uso y roto).
- **El backend no arrancaba** sin Supabase configurado → el cliente Supabase ahora es opcional (SQLite en local).
- `requirements.txt`: añadidas dependencias que se usaban sin declarar (`PyJWT`, `tenacity`,
  `langchain-google-genai`), quitadas las que ya no se usan; arreglado un salto de línea que lo rompía.
- **Reintentos LLM**: `llm_retry` existía pero no se usaba en ningún sitio y capturaba excepciones del SDK
  equivocado. Ahora `generate_content_with_retry` envuelve todas las llamadas a Gemini y reintenta
  solo 5xx/429/red (no claves inválidas ni 400). Sustituye a las PRs #32, #33 y #34 de Jules.
- `Dockerfile` apuntaba a rutas inexistentes; corregido.
- Tests: 26/26 pasan ejecutando cada fichero por separado.

## 4. Plan (≈6 semanas hasta el 18 dic)

### Fase 0 — Decisiones (esta semana)
- [ ] Confirmar elegibilidad (estudiante + equipo) y registrarse.
- [ ] Cerrar las PRs #32/#33/#34 de Jules (duplicadas, sustituidas por esta rama).
- [ ] Mergear `revival/cleanup`.

### Fase 1 — Recorte del producto (semana 1–2)
- [ ] Quitar Builder, Debugger, E2B (`E2BTerminal`, `MVPBuilderView`, `FileTree`, endpoints `/build*`, `/fix`).
  Sustituir por "Exportar `ai-context.md` para Claude Code / Cursor / Lovable".
- [ ] Decidir si se mantienen Architect y UI/UX o se fusionan en un único "Blueprint" ligero.
- [ ] Partir `frontend/app/workspace/[id]/page.tsx` (2.000 líneas) y `SprintBoard.tsx`.
- [ ] Unificar las llamadas Gemini: VC y Pivot usan LangChain, el resto el SDK nativo → todo SDK nativo.
  Igual con LangGraph: ya no hay grafo, quitar la dependencia si no se reintroduce.
- [ ] Arreglar `tests/test_main.py` (parchea `sys.modules` globalmente y rompe la ejecución conjunta).

### Fase 2 — Lo que puntúa (semana 2–4)
- [ ] **Human checkpoints de verdad**: tras Market Research el founder marca cada supuesto clave
  (ICP, tamaño de mercado, competidores) como ✅ de acuerdo / ❌ en desacuerdo + motivo; los agentes
  siguientes reciben esas objeciones. Igual tras el veredicto del VC.
- [ ] **Fuentes verificables**: activar *grounding* con Google Search en Market Research y mostrar
  enlaces por afirmación (comprobar límites del free tier).
- [ ] **Medidor de frugalidad**: registrar llamadas/tokens por ejecución y mostrarlo en la UI.
- [ ] **Modo demo sin login** (o usuario de prueba) para que el jurado lo pruebe gratis.

### Fase 3 — Entrega (semana 5–6)
- [ ] Desplegar (frontend en Vercel, backend en Render/Fly free tier, Supabase free).
- [ ] README nuevo en inglés + diagrama de arquitectura.
- [ ] AI Disclosure, Time-Saved Report, Human Judgment, Responsible AI.
- [ ] Vídeo ≤3 min con una ejecución completa incluyendo el checkpoint.

## 5. Después del hackathon
Si el feedback es bueno: probar con 10–20 founders reales (incubadoras de tu universidad), y medir si
vuelven a usarlo. Si no, el código limpio y los prompts quedan como pieza de portfolio sólida.
