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
Bonus a los que se puede optar: **Rovo agents** ($1.500) y, si se puede acceder, **Teamwork Graph** ($1.500).

### Flujo de la demo
1. Página de propuesta en Confluence, creada desde una plantilla de SprintFounders.
2. **Market Research Agent**: ICP, tamaño de mercado y competidores. Escribe una página hija.
3. **Déjà-vu check**: busca en Confluence y Jira (CQL/JQL) iniciativas o decisiones similares y las cita con enlace.
4. **Checkpoint humano**: tabla de supuestos clave en la que el equipo marca ✅/❌ y añade un motivo.
5. **VC Devil's Advocate**: lee las objeciones del equipo y emite un veredicto: *go*, *pivot* o *kill*.
6. **CFO Agent**: unit economics básicos y punto de equilibrio.
7. **Si es *go***: crea una épica con historias en Jira a partir del alcance del MVP.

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

## 4. Calendario (7 semanas)

### Semana 1 · 4–10 nov — Arranque y decisión
- [x] Instalar Node 22 o 24 LTS con nvm (ahora tienes **Node 26**, que Forge no soporta).
- [x] Instalar el CLI con `npm install -g @forge/cli` y ejecutar `forge login` (token de API de Atlassian, gratis).
- [x] Sitio con Rovo → **puerta superada** con el sitio de demo de Forge (el de Gmail no admite Rovo).
- [x] Desplegar el agente Rovo (directamente el de Market Research) (o de macro de Confluence, si no hay Rovo).
- [x] Mover el código antiguo a `legacy/` y crear `forge/`.

### Semana 2 · 11–17 nov — Primer agente de principio a fin
- [ ] Plantilla de propuesta en Confluence (pendiente).
- [x] Market Research Agent: leer la página y generar el informe. La acción crea la página hija.
- [ ] Medir el consumo por ejecución (GB-s y llamadas al LLM).

### Semana 3 · 18–24 nov — El contexto (lo que nos diferencia)
- [x] Déjà-vu check: búsqueda CQL/JQL de iniciativas similares, con enlaces citados en el informe.
- [ ] Investigar si se puede acceder a la **Teamwork Graph API** desde Forge. Si sí, usarla para el bonus.
- [x] VC Devil's Advocate Agent: responde a cada objeción del equipo (comentarios en línea y al pie), veredicto GO/PIVOT/STOP y criterios de parada (4 nov).

### Semana 4 · 25 nov–1 dic — Checkpoint humano y números
- [x] Checkpoint humano: en lugar de una tabla, el equipo rebate con **comentarios de Confluence** (nativo, sin UI propia) y el Devil's Advocate dictamina cada uno.
- [ ] CFO Agent.
- [x] Acción "crear épica e historias en Jira": borrador → aprobación → épica + historias hijas con enlace a la propuesta (4 nov, probado: CSCLIN-1..7).

### Semana 5 · 2–8 dic — Producto completo
- [ ] **Antes del 3 dic: grabar una demo completa "de seguro"** (pantalla sin voz) por si el sitio pierde Rovo (§5).
- [ ] Panel de resumen: veredicto, puntuaciones y supuestos rebatidos.
- [ ] Datos de demo sintéticos: un espacio de Confluence y un proyecto de Jira con "historia" de la empresa ficticia.
- [ ] Manejo de errores visible para el usuario (sin trazas internas en pantalla).

### Semana 6 · 9–15 dic — Endurecer
- [ ] Probar el **enlace de instalación** en un sitio limpio.
- [ ] Revisar consumo y permisos (*scopes* mínimos en el manifest).
- [ ] README en inglés, con capturas y un diagrama.

### Semana 7 · 16–22 dic — Entrega
- [ ] Vídeo de menos de 5 min: problema → demo completa → contexto → checkpoint → épicas en Jira.
- [ ] Texto en Devpost: categoría, bonus y explicación del requisito técnico (manifest y módulos Forge).
- [ ] **Enviar el 20 dic.** Los días 21 y 22 quedan de margen.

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
| Aviso de Billing en gongarmart: "método de pago antes del 4 dic o se desactiva" | Un empleado de Atlassian respondió en un [caso análogo](https://community.developer.atlassian.com/t/forge-app-hosting-shows-payment-details-needed-before-nov-1-with-a-0-estimate-will-free-tier-apps-be-deactivated/103557) que con factura de 0 $ no hay desactivación, y que si te pasas hay periodo de gracia. Riesgo bajo. Seguro: demo grabada antes del 3 dic. Si aun así se desactiva, se vuelve a añadir el producto en plan Free, o se crea otro sitio para terminar |
| Agotar los ~300 créditos Rovo del mes | Medir el gasto por ejecución en la semana 2, limitar las pruebas completas, cachear informes. Sin tarjeta, no se puede cobrar el exceso |

## 6. Estado del repositorio (hecho el 4 nov)

Limpieza en la PR #35: código muerto eliminado, backend arrancando, reintentos de LLM correctos y
tests en verde. Ese código pasa a `legacy/` en la semana 1.
