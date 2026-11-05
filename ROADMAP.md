# SprintFounders → Codegeist 2026 — Hoja de ruta

_Actualizado: 4 nov 2026. Entrega: **22 dic 2026, 12:00 PT (21:00 hora peninsular)**. Objetivo interno: enviar el **20 dic**._

## ✅ Tus tareas ahora

Las cosas que necesitan tu cuenta o tus credenciales, en orden. Claude se encarga del resto.

- [x] Registrarte en Codegeist (Devpost).
- [x] Crear el sitio de desarrollador `gongarmart.atlassian.net`. **No sirve para Rovo**: Atlassian no activa Rovo en organizaciones registradas con Gmail.
- [x] Crear el **sitio de demo de Forge** `one-atlas-ijbd.atlassian.net` (Enterprise + Rovo, caduca el **2 feb 2027**). La app está instalada en Confluence y Jira.
- [x] **Comprobar que Rovo responde** en el sitio de demo: botón de Rovo/Chat en la barra superior, escribe "hola".
- [x] **Datos de prueba** (en el sitio de demo): espacio `SprintFounders Demo` con las dos páginas de ejemplo (una propuesta y un "retro" de una iniciativa cancelada).
- [x] Token de API y `forge login`.
- [x] `forge register` (Developer Space "SprintFounders"), `deploy` e `install`.
- [x] Primera prueba del agente "SF Market Research": las 3 acciones funcionan y el déjà-vu encuentra el retro y cambia el análisis (4 nov).
- [ ] Tras la primera prueba: mirar en admin.atlassian.com cuántos créditos Rovo ha gastado.
- [ ] **Antes del 3 dic**: comprobar en el admin del sitio de demo que **no hay tarjeta** y que el uso extra de Rovo está desactivado.
- [ ] Semana 7: grabar la voz del vídeo y enviar en Devpost (solo tú puedes).

## 0. Reglas del proyecto

1. **Presupuesto ≈ 0 €.** Lo primero es usar lo que da gratis Atlassian (sitio de desarrollador, Rovo y la cuota gratuita de Forge). Si no basta, se recurre al plan gratuito de Gemini. Solo se paga si no queda otra, y el gasto tiene que ser mínimo y con un límite fijado de antemano.
2. **Cada llamada a un LLM tiene que justificarse.** Una llamada por agente y ejecución, sin bucles de reintento ciegos. Los resultados se guardan en caché para no repetir trabajo.
3. **Datos de demo sintéticos.** Nada real ni personal, porque los planes gratuitos pueden usar los datos que reciben.

## 1. El producto

**Antes:** una web (Next.js + FastAPI) que valida ideas de founders.
**Ahora:** una app **Forge** que mete un *comité de agentes escépticos* dentro de Confluence y Jira.

> Un equipo escribe una propuesta de nueva iniciativa en Confluence. Antes de que se apruebe
> presupuesto, SprintFounders la pone a prueba: mercado, abogado del diablo, números. Además la
> **contrasta con lo que la empresa ya sabe**: iniciativas parecidas que se probaron, decisiones
> anteriores y proyectos de Jira cancelados. El equipo rebate los supuestos, y si la propuesta
> sigue adelante, el MVP se convierte en épicas de Jira.

Encaja con el tema del hackathon ("build with context") y con la categoría **Apps for Business Teams**.
Bonus (una entrega solo puede ganar **uno**, pero puede optar a varios, $1.500 cada uno, 6 ganadores):
**Best Agents** (ya cumplimos), **Teamwork Graph** (objetivo principal: encaja con "contexto" y habrá
menos competencia) y **MCP** (`rovo:mcp`, si sobra tiempo: reutiliza las acciones que ya existen).

### Criterios oficiales (5, con el mismo peso)
1. **Technological Implementation** (desempata primero). 2. **Design**: producto completo y coherente,
no una prueba de concepto. 3. **Potential Impact**: problema real, público concreto, demostrado.
4. **Innovation/Idea**. 5. **Presentation**: los jueces **solo tienen que ver 3 minutos** del vídeo.

### Idea central revisada (4 nov): "el comité que recuerda"
El valor no es "una IA que analiza tu idea" (hay cientos), sino **cerrar el ciclo de la decisión**:
historial de la empresa → veredicto → épica → **criterios de parada que se vigilan solos**.

### Flujo de la demo
1. Página de propuesta en Confluence, creada desde una plantilla de SprintFounders.
2. **Precedent & Market Scan** (el actual Market Research, con el foco en lo que la empresa ya intentó).
3. **Déjà-vu check**: Confluence, Jira (CQL/JQL) y, si es accesible, **Teamwork Graph**.
4. **Checkpoint humano**: el equipo rebate con comentarios de Confluence.
5. **Devil's Advocate**: dictamina cada objeción y da GO / PIVOT / STOP. La economía (antes "CFO Agent")
   es un eje del comité con su propia sección, no un agente aparte.
6. **Panel del comité** en la propuesta: veredicto, puntuación por ejes, objeciones y fases.
7. **Si es GO o PIVOT**: épica con historias **y las fases de 30/60/90 días como incidencias con fecha**.
8. **Vigilancia**: un *scheduled trigger* revisa las fases vencidas y avisa en la propuesta.

## 2. Arquitectura de coste mínimo

| Pieza | Opción elegida | Coste |
|---|---|---|
| Sitio de pruebas | Sitio de desarrollador de Atlassian (Jira y Confluence gratis para desarrollo) | 0 € |
| Razonamiento de los agentes | **Rovo agents** (`rovo:agent`): el LLM lo pone Atlassian y los créditos se cobran al sitio del cliente, no al desarrollador | 0 € si el sitio de desarrollo tiene Rovo (**hay que verificarlo**) |
| Plan B para el LLM | Gemini Flash, **plan gratuito**, llamado desde una función Forge con *egress* declarado | 0 € dentro de los límites del plan gratuito |
| ~~Forge LLMs~~ | **Descartado**: no tiene cuota gratuita y cada token se cobra al desarrollador | — |
| ~~Forge Containers~~ | **Descartado**: no tiene cuota gratuita | — |
| Lógica (acciones) | Forge Functions: 200.000 GB-s/mes gratis | 0 € |
| Estado | **Propiedades de contenido de Confluence y Jira** (los datos viven en el propio sitio). KVS solo si hace falta (0,1 GB/mes gratis). Nada de SQL | 0 € |
| Logs | Lo mínimo (1 GB/mes gratis) | 0 € |
| Vídeo | OBS + DaVinci Resolve (gratis) | 0 € |

Fuentes: [precios de Forge](https://developer.atlassian.com/platform/forge/forge-platform-pricing/),
[tutorial de agente Rovo](https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-agent/).
Ojo: el uso en desarrollo **cuenta** para la cuota gratuita (excepto en *sandboxes*), así que hay que
vigilar el consumo en la consola de desarrollador.

**Sitio de desarrollo (confirmado el 4 nov):** Jira, Confluence y Service Collection en **Standard**, con
factura de USD 0,00. Traen **~300 créditos Rovo al mes** (25 + 25 + 250), probablemente compartidos.
Hay que racionarlos: los tests unitarios no usan IA, y las pruebas completas con Rovo solo se hacen
cuando hay algo nuevo que probar.

### Puerta de decisión (semana 1): ¿hay Rovo en el sitio de desarrollo?
_El plan Standard incluye Rovo, así que lo más probable es que sí. Falta confirmar que el chat responde._
- **Sí** → los agentes son `rovo:agent`, con prompts reducidos a partir de los actuales, y las acciones (`action`) son funciones Forge que leen y escriben en Confluence y Jira.
- **No** → la interfaz pasa a ser una macro o panel de Confluence (UI Kit). Las funciones Forge llaman a Gemini en su plan gratuito y se pierde el bonus de Rovo. Si los jueces tienen Rovo, se puede añadir un `rovo:agent` "fino" sin haberlo probado en local, pero es arriesgado.

## 3. Qué se aprovecha del código actual

- **Prompts** (`backend/services/*.py`): se extraen a `forge/src/prompts/` y se reducen. Son lo más valioso.
- **Esquemas de salida** (`backend/schemas/agent_results.py`): se convierten en tipos TypeScript y validación.
- **Lógica de exportación a Markdown**: sirve de referencia para el formato de las páginas de Confluence.
- **El resto** (frontend Next.js, FastAPI, SQLite/Supabase, Builder/E2B) queda en el repo como `legacy/` hasta la entrega y después se borra.

## 4. Plan por niveles (revisado 4 nov)

Objetivo: un 9/10 en cada criterio oficial. Cada nivel se puede entregar aunque el siguiente no llegue.
Días = días de trabajo aproximados. Hay ~46 días de calendario hasta el 20 dic.

### Nivel A · imprescindible (~17 días) → nota estimada 82–85
- [x] **Botón "Load sample company"** (4 nov, probado: 6 páginas + 2 objeciones en Confluence, 9 elementos cerrados en Jira): crea en el sitio del juez un espacio con historia ficticia y añade épicas pasadas a un proyecto de Jira que elige el usuario (piloto cancelado, retro, decisiones). Sin esto, el déjà-vu no funciona en el sitio del juez.
- [x] Plantilla de propuesta en Confluence (botón en la página Get started, 4 nov).
- [x] Veredicto estructurado (puntuación por ejes, objeciones, fases) guardado en propiedades de contenido (4 nov).
- [x] **Panel del comité** en la propuesta + insignia en la cabecera (4 nov, insignia probada) ("PIVOT · 52"), con botón que abre el chat del agente (`rovo.open`).
- [x] Sección **Economics** dentro del Devil's Advocate (sustituye al CFO Agent) (4 nov).
- [x] Fases de 30/60/90 días como incidencias de Jira con fecha, hijas de la épica (4 nov, probado: CSCLIN-24..26).
- [x] **Vigilancia** (4 nov, probado: CSCLIN-24..26): *scheduled trigger* diario que detecta fases vencidas y avisa en la propuesta.
- [x] Eventos: comentario nuevo → "hay objeciones nuevas" (trigger); fase cerrada en Jira → el panel lo lee en directo (4 nov, pendiente de probar).
- [x] Errores claros para el usuario, sin trazas internas (4 nov).
- [x] Grabación: una sola, al final (16–20 dic), con la versión que se entrega en Devpost. Sin demo "de seguro" previa.

### Nivel B · el salto (~10 días) → 88–91
- [ ] **Teamwork Graph API** en el déjà-vu (Preview; puede requerir *allowlist* → probar el `echo` lo primero). Bonus principal.
- [ ] Panel en la **épica de Jira**: por qué existe, veredicto, condiciones y estado de las fases.
- [ ] **Página de cartera** (global page): todas las iniciativas en semáforo.
- [ ] Ampliar el caso de uso a **cualquier petición de presupuesto** (campaña, herramienta, contratación, proveedor).
- [ ] Nombre nuevo (propuesta: **Precedent**) en manifest, agentes, README y vídeo.
- [ ] CI gratis con GitHub Actions (tests + `forge lint`).

### Nivel C · si todo va bien (~6 días) → 92–95
- [ ] **Registro de supuestos**: cada supuesto con estado, confirmado o tumbado por las fases.
- [ ] `rovo:skill` reutilizable ("check precedents") que otros agentes puedan usar.
- [ ] `rovo:mcp` + `skill.md` (bonus MCP).

### Descartado
- ~~CFO Agent~~ (tercer muro de texto) · ~~agentes asignables~~ (solo existen para agentes remotos A2A en EAP, fuera de Forge) · ~~conector de Teamwork Graph~~ (es para datos de fuera de Atlassian) · ~~Marketplace~~ (ver §5) · acceso a la web y servicios externos.

### Entrega (16–20 dic)
- [ ] Probar el **enlace de instalación** en un sitio limpio, siguiendo solo las instrucciones del README.
- [ ] Revisar consumo y *scopes* mínimos.
- [ ] README en inglés con capturas, diagrama e instrucciones para jueces.
- [ ] Vídeo de 2:50 con voz IA (licencia que permita uso público) y subtítulos: gancho (15 s) → el agente encuentra el fracaso anterior → objeción y veredicto → panel → épica y fases → "30 días después": aviso automático.
- [ ] Texto en Devpost: problema con datos **públicos citados** (nada de entrevistas inventadas), personas de ejemplo marcadas como ilustrativas, categoría, bonus y requisito técnico.
- [ ] **Enviar el 20 dic.**

## 5. Riesgos

| Riesgo | Mitigación |
|---|---|
| El sitio de desarrollo no tiene Rovo | Plan B con Gemini gratis y UI Kit (§2) |
| Límites del plan gratuito de Gemini durante la demo | Caché de resultados y ejecuciones grabadas para el vídeo |
| Teamwork Graph no accesible | Es un bonus: se sustituye por CQL/JQL, que sí está disponible |
| Filtro de contenido de Atlassian sobre los prompts de agentes ("Agent not allowed") | Pasar `forge lint` tras cada cambio de prompt. Si bloquea, búsqueda binaria por líneas y reformular el bloque |
| Curva de aprendizaje de Forge | Semana 1 dedicada a ello, partiendo de las plantillas oficiales del CLI |
| Pasarse de la cuota gratuita de Forge | Revisar el consumo cada semana en la consola de desarrollador |
| Sitio de demo caduca el 2 feb 2027 o se borra | Cubre la entrega (22 dic). Los jueces instalan en sus sitios. Si se pierde, `forge site provision` pide otro |
| Aviso de Billing en gongarmart: "método de pago antes del 4 dic o se desactiva" | Un empleado de Atlassian respondió en un [caso análogo](https://community.developer.atlassian.com/t/forge-app-hosting-shows-payment-details-needed-before-nov-1-with-a-0-estimate-will-free-tier-apps-be-deactivated/103557) que con factura de 0 $ no hay desactivación, y que si te pasas hay periodo de gracia. Riesgo bajo. Si aun así se desactiva, se vuelve a añadir el producto en plan Free, o se crea otro sitio para terminar |
| Marketplace: una app publicada ya no se puede repartir por enlace de instalación (los jueces lo necesitan), el listado multi-app está "coming soon" y el consumo de usuarios reales lo pagaría el desarrollador | No se publica. Solo se reconsideraría con una copia aparte de la app |
| Teamwork Graph API en Preview, con posible *allowlist* | Probar `echo` en el nivel B; si falla, pedir *allowlist* a soporte y seguir con CQL/JQL |
| Agotar los ~300 créditos Rovo del mes | Medir el gasto por ejecución en la semana 2, limitar las pruebas completas, cachear informes. Sin tarjeta, no se puede cobrar el exceso |

## 6. Estado del repositorio (hecho el 4 nov)

Limpieza en la PR #35: código muerto eliminado, backend arrancando, reintentos de LLM correctos y
tests en verde. Ese código pasa a `legacy/` en la semana 1.
