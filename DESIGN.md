# DESIGN.md — Sistema Visual de Off The Record

> **Dirección estética:** **Editorial Analógico Nocturno (*Liner Notes & Mastering Studio*)**.
> Inspirado en libretos de vinilo, notas técnicas de estudio de masterización y revistas musicales de autor: sobrio, íntimo, cálido y preciso. Se aleja deliberadamente de la estética genérica de SaaS oscuro y de los clones neón de Spotify.

---

## 1. Principios Rectores y Reglas Anti-*AI-Slop*

### Prohibiciones estrictas
1. **Cero paleta SaaS cliché:** prohibido `slate-950`, fondos azulados fríos genéricos, degradados arcoíris o *glow* neón gratuito alrededor de tarjetas y botones.
2. **Cero *cards* dentro de *cards*:** evitar anidar contenedores redondeados con bordes y sombras uno dentro de otro; usar separación por espacio negativo, líneas divisorias finas (*hairlines* `1px`) y jerarquía tipográfica.
3. **Cero emojis en controles de interfaz:** usar exclusivamente iconografía lineal coherente (`lucide-react` con trazo uniforme `1.5px`) o numeración tipográfica (`01 / 06`).
4. **Cero diálogos nativos:** nunca usar `window.alert()`, `confirm()` ni `prompt()`.
5. **Integridad de texto:** los títulos largos de canciones o colaboraciones (p. ej. `A$AP Rocky;Tyler, The Creator;...`) deben envolverse o truncarse con limpieza sin romper la geometría móvil (`360px`) ni las tarjetas PNG.

---

## 2. Tokens de Color (`CSS Variables` + Tailwind)

Paleta restringida sobre carbón cálido y papel marfil para garantizar contraste WCAG AA sin deslumbramiento:

| Token | Hex | Uso previsto |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0D0C0B` | Fondo principal de la aplicación (carbón cálido mate) |
| `--bg-surface` | `#161412` | Superficies elevadas (dropzones, barras, modal BYOK, filas activas) |
| `--bg-elevated` | `#1F1C19` | Hover de filas, tooltips de gráficas y paneles secundarios |
| `--border-hairline` | `#2A2622` | Líneas divisorias editoriales y bordes sutiles `1px` |
| `--ink-primary` | `#F2EDE4` | Texto principal y titulares (marfil papel, nunca `#FFFFFF` puro) |
| `--ink-secondary` | `#9C9488` | Subtítulos, metadatos, ejes de gráfica y notas de pie |
| `--ink-muted` | `#666057` | Líneas guía, numeración secundaria y placeholders |
| `--accent-vermilion` | `#E2583E` | Acento único principal (CTAs primarios, foco activo, marcador cinta/VU) |
| `--accent-brass` | `#C8A25A` | Acento técnico secundario exclusivo para comparativas y datos destacados |
| `--state-ok` | `#629C7A` | Validación de CSV / clave conectada (discreto, nunca neón) |
| `--state-warn` | `#D49449` | Advertencias de cobertura parcial (`Genres` vacíos, sin `Added At`) |
| `--state-error` | `#D45B5B` | Errores accionables de formato o fallo de API BYOK |

---

## 3. Sistema Tipográfico

Contraste intencional entre **voz editorial** (narrativa), **claridad funcional** (UI) y **precisión de instrumento** (cifras acústicas):

- **Display / Titulares de capítulo y citas IA (`--font-display`):** `Fraunces` (o `Instrument Serif` como alternativa directa; carga local/Google Fonts con `font-display: swap`). Uso exclusivo en portada, títulos de capítulo (`01`–`06`), veredicto y cifras heroicas.
- **UI y Lectura (`--font-sans`):** `Plus Jakarta Sans` (o `DM Sans`; nunca `Inter`). Interlineado generoso (`1.6`) y ancho máximo de lectura editorial de `62ch`–`68ch`.
- **Instrumentación y Datos (`--font-mono`):** `JetBrains Mono` con `font-variant-numeric: tabular-nums` **obligatorio** en todo valor numérico: BPM, dB, años, porcentajes, tonalidades (`Key/Mode`), conteos y columnas numéricas del Explorador.

---

## 4. Ritmo Espacial y Experiencia *Scrollytelling* vs Explorador

1. **Portada e Ingesta:** Composición limpia de doble columna en escritorio (propuesta + guía Exportify de 3 pasos a la izquierda; dropzones de CSV + botón prominente **"Probar con biblioteca de ejemplo"** a la derecha) y apilada sin scroll lateral en `360px`.
2. **Modo *Scrollytelling* (Capítulos 1–6):**
   - Cada capítulo ocupa un bloque respirable separado por una regla editorial (`01 / EL ARCHIVO`, `02 / ADN SONORO`, etc.) con ancho contenido (`max-w-4xl`) para mantener foco cinematográfico.
   - Transiciones suaves con `Framer Motion` (`opacity` y desplazamiento sutil `y <= 16px`, respetando `prefers-reduced-motion: reduce`).
   - Las cápsulas narrativas de la IA se presentan como *notas de libreto* tipográficas (borde izquierdo `2px` en `--accent-vermilion` o fondo `--bg-surface` limpio), diferenciándose visualmente del dato matemático puro.
3. **Modo Explorador:**
   - Aprovecha ancho mayor (`max-w-6xl`) con barra fija de filtros combinados, tarjetas de distribución con *hairlines* y tabla limpia de alta legibilidad.
   - En móvil (`360px`), la tabla se adapta a filas editoriales compactas (título + artista + métricas clave en mono) para evitar scroll horizontal torpe.

---

## 5. Visualización de Datos (`Recharts` / SVG)

- Gráficas sin ruido decorativo: eliminar fondos de caja superfluos, usar líneas de rejilla en `--border-hairline` discontinuo (`strokeDasharray="2 4"`) y ejes en `--font-mono` `11px` `--ink-secondary`.
- **Cuadrante *Valence* vs *Energy*:** plano cartesiano limpio con cuatro cuadrantes etiquetados en voz sutil (p. ej. *Euforia / Tensión / Calma / Melancolía*) y puntos semitransparentes en `--accent-vermilion` / `--accent-brass`.
- **Comparativas (*La Evolución*):** usar `--ink-secondary` o `--accent-brass` para *Histórico (`Liked Songs`)* y `--accent-vermilion` para *Momento Actual (`Top`)*.

---

## 6. Plantillas de Tarjetas Compartibles PNG (`1080×1920`)

- Formato vertical `9:16` (`1080×1920 px`) con márgenes de seguridad generosos (`>= 80px` arriba/abajo para evitar solapamientos con la UI de Instagram Stories / X).
- **3–4 láminas definidas:**
  1. *Portada ADN Sonoro* (BPM, dB, tonalidad dominante, modo Mayor/Menor, minicuadrante).
  2. *El Contraste* (tema más *underground* vs más *mainstream* con su puntuación de popularidad).
  3. *El Veredicto Off The Record* (cita editorial breve de la IA o síntesis base + 3 métricas clave).
- Pie discreto en todas las láminas: sello tipográfico `OFF THE RECORD` + año/edición.
- Captura vía `html-to-image` tras verificar `await document.fonts.ready` para impedir fallbacks de fuente del sistema en la imagen final.

---

## 7. Estados de Interfaz y Responsividad

- **Loading:** indicadores sobrios con texto de estado real (*"Leyendo pistas..."*, *"Consultando tu modelo..."*); skeleton limpio sin parpadeos agresivos.
- **Empty / Parcial:** si faltan CSVs opcionales (`Saved Albums` o `Liked Songs`) o si el archivo carece de fechas válidas (`1970`), explicar qué aporta subirlos sin bloquear el resto de la historia.
- **Error:** banner inline claro en `--state-error` con causa concreta (cabeceras faltantes, CORS en Ollama, clave rechazada) y botón de reintento o vuelta a **Modo Base** sin perder datos cargados.
- **Checklist mínimo visual por slice:** inspeccionar en navegador real a **`360px`** y **`1280px`**, verificar contraste de `--ink-secondary` sobre `--bg-surface` y comprobar ausencia de scroll horizontal.
