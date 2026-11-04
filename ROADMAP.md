# SprintFounders — Hoja de ruta de recuperación

_Revisión: 4 nov 2026. Rama de trabajo: `revival/cleanup`._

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

## 2. Hackathons objetivo

Requisitos: poder ir **solo** y que se admitan **proyectos ya existentes**.

### ⭐ Principal: Codegeist 2026 — Atlassian (Devpost)
<https://codegeist2026.devpost.com/>

| | |
|---|---|
| Envíos | 27 oct → **22 dic 2026, 12:00 PT** (21:00 hora peninsular) |
| Quién | Individuos mayores de edad, equipos u organizaciones. **Solo permitido** |
| Premios | $120.000 en total |
| Proyectos previos | **Permitidos** si se *reconstruyen en Forge* tras el 27 oct, con manifest y ≥1 módulo Forge |
| Categoría | **Best Agents – Rovo** (agentes `rovo:agent` / skills / actions) |

Cómo encaja: SprintFounders pasa a ser un conjunto de **agentes Rovo dentro de Confluence/Jira**.
Un PM o founder escribe una idea en una página de Confluence, y los agentes (Market Research, VC
abogado del diablo, CFO) la someten a prueba y escriben sus informes como páginas. El alcance del MVP
se convierte en épicas e historias de Jira. Lo que más vale del proyecto, los prompts, se traslada
casi directamente. Hay que tirar el frontend Next.js y reescribir en TypeScript sobre Forge: es un
cambio grande, pero aceptable con 7 semanas.

### Secundario: Arbiter Hacks V1 (Devpost)
<https://arbiter-hacks-v1.devpost.com/>

- Envíos hasta el **21 dic 2026**. Equipos de 1 a 4, **solo permitido**. Track General: cualquier proyecto.
- Premios: $2.100 al primero y $1.550 al segundo (track General).
- Las bases **no dicen nada** sobre proyectos previos. Hay que confirmarlo en su Discord antes de contar con ello.
- Encaja con la app web actual tras la Fase 1. Esfuerzo bajo: repo, vídeo y descripción.

### Descartados
- *AI Agents for Founders (HETIC)*: solo estudiantes, equipos de 2 a 4 y únicamente proyectos nuevos.
- *Kiroween 2026*: "New Projects Only".
- *Vultr Agent Rush* (lablab.ai): cierra el 8 nov y obliga a desplegar en Vultr.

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
- [ ] Registrarse en Codegeist y pedir la Atlassian Cloud Developer License (gratis).
- [ ] Preguntar en el Discord de Arbiter si admiten proyectos previos.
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

### Fase 1b — Port a Forge / Rovo para Codegeist (semana 2–5)
- [ ] App Forge con `rovo:agent` para Market Research, VC y CFO, reutilizando los prompts actuales.
- [ ] `rovo:action`s: crear una página de Confluence por informe y crear épicas e historias en Jira a partir del MVP.
- [ ] Checkpoint humano: el usuario comenta o rebate supuestos en la página y el siguiente agente lo lee.
- [ ] Enlace de instalación para el jurado y vídeo de 3 min.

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
