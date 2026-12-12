# SPEC.md — Off The Record (V1)

> **Perfil de rigor:** `Perfil 1 — SDD Pragmático` (motor puro blindado con TDD + UI ágil regida por [DESIGN.md](DESIGN.md)).
> **Origen del producto:** [idea.md](idea.md) y estrategia de portfolio en `F:\Code\ROADMAP_PROYECTOS.md` (Ola 2 · Repo privado + Live Demo pública en Cloudflare Pages a coste `0 €`).

---

## 1. Propósito y Propuesta de Valor

**Off The Record** combina el cálculo matemático exacto en el navegador sobre datos reales de Spotify (exportados vía Exportify) con narrativa editorial generada por Inteligencia Artificial bajo modelo **BYOK (*Bring Your Own Key*)**. Cubre el hueco entre la superficialidad visual de *Spotify Wrapped* y la frialdad tabular de *Stats.fm*, con privacidad absoluta (los CSVs nunca abandonan el dispositivo) y coste de tokens `0 €` para el creador.

---

## 2. Alcance de V1 y No-Objetivos Explícitos

### Dentro de V1
- Aplicación SPA estática `100 % client-side` (**Vite + React + TypeScript**), bilingüe **Español (`es`) / Inglés (`en`)** en interfaz, formato de datos y salida IA.
- Ingesta multi-CSV de Exportify: **1 CSV principal obligatorio** (Top del año o playlist principal) + **opcionales** (`Liked Songs`, `Saved Albums` y playlists extra con etiqueta de rol).
- Guía visual de 3 pasos para Exportify + botón en 1 clic **"Probar con biblioteca de ejemplo"** cargado por `fetch` bajo demanda desde `public/demo/` (anonimizado y ligero, `~150–300 KB`).
- **Modo Base** (gratis, sin API Key) y **Modo Off The Record** (BYOK con Gemini, OpenAI, Anthropic y endpoint compatible OpenAI/Ollama local).
- **1 historia curada insignia** (*"Tu Edición Off The Record"*) de **6 capítulos** en *Scrollytelling*, diseñada sobre una abstracción extensible (`StoryDefinition`) donde cada historia define su propio tono y qué datasets alimentan cada capítulo.
- **Modo Explorador** completo: tabla buscable/ordenable, filtros combinados (artista, género, década, BPM, popularidad, origen), distribuciones y *scatter plot* interactivo (*Valence* vs *Energy*) con cápsulas generadas en la única llamada IA.
- **Exportación PNG** de 3–4 tarjetas verticales compartibles (`1080×1920`) mediante `html-to-image`.

### No-Objetivos de V1 (Fuera de alcance)
- Backend, base de datos, cuentas de usuario o persistencia en servidor.
- Login OAuth con Spotify o consumo de API de Spotify en vivo *(V2)*.
- Ingesta de `StreamingHistory*.json` del paquete oficial de privacidad de Spotify *(V2)*.
- Múltiples historias seleccionables o selector global de tono para el usuario *(en V1 hay una sola historia con tono editorial propio; el catálogo multi-historia llega en V2)*.
- Envío de filas crudas del CSV o URIs personales al LLM.

---

## 3. Reglas del Parser Exportify y Limpieza (`WHEN / THEN`)

Todas estas reglas viven en `src/core/` y requieren cobertura TDD obligatoria en `Vitest` usando fixtures anonimizados extraídos de casos reales:

1. **BOM UTF-8 y validación de esquema:**
   - `WHEN` un CSV comienza por UTF-8 BOM (`\uFEFF`) `THEN` se elimina antes de parsear cabeceras para no corromper `Track URI`.
   - `WHEN` faltan columnas críticas de Exportify (`Track URI`, `Track Name`, `Artist Name(s)`, `Release Date`, `Popularity`, `Danceability`, `Energy`, `Valence`, `Tempo`) `THEN` el parser rechaza el archivo con un mensaje tipado localizado (`es`/`en`), sin usar `alert()`.
2. **Separación de artistas múltiples:**
   - `WHEN` `Artist Name(s)` contiene `;` o `,` (ej. `Tyler, The Creator` o `Alvaro Diaz;Randy Nota Loca`) `THEN` se divide exclusivamente por `;` aplicando `trim()`, nunca por `,`.
3. **Géneros vacíos:**
   - `WHEN` `Genres` está vacío (36–62 % de pistas reales) `THEN` la pista se excluye del ranking de géneros sin crear categorías ficticias (`"Sin género"`), exponiendo `untaggedGenresRatio` como métrica informativa.
4. **Audio features ausentes:**
   - `WHEN` una pista tiene vacío algún campo numérico (`Danceability`, `Energy`, `Key`, `Loudness`, `Mode`, `Speechiness`, `Acousticness`, `Instrumentalness`, `Liveness`, `Valence`, `Tempo`, `Time Signature`) `THEN` se excluye únicamente de los cálculos que usan ese campo (nunca se imputa `0`) y se registra `analyzedTracks / totalTracks`.
5. **Fecha `Added At` centinela (`1970`):**
   - `WHEN` `Added At` es vacío o comienza por `1970-01-01` (patrón real de playlists *Wrapped*) `THEN` se ignora en los picos temporales de acumulación (`El Archivo`); si un dataset no tiene fechas válidas, la gráfica temporal muestra estado informativo en lugar de datos de 1970.
6. **Fechas parciales de lanzamiento:**
   - `WHEN` `Release Date` llega solo con año (`YYYY`, 4 dígitos) o `YYYY-MM` `THEN` `releaseYear` se extrae por parseo literal entero de los primeros 4 dígitos válidos, evitando desplazamientos UTC de `new Date()`.
7. **Deduplicación y agrupación de `Saved Albums`:**
   - `WHEN` un CSV repite `Track URI` (observado en `Saved_Albums.csv`) `THEN` se deduplica por `Track URI` antes de calcular promedios del dataset.
   - `WHEN` se procesa `Saved Albums` (exportado fila por canción con `Artist Name(s)` variable según colaboraciones) `THEN` los álbumes únicos se agrupan por `(Album Name, Release Date)`, asignando como artista principal el primer artista del corte inicial.

---

## 4. Motor Estadístico y Estructura Editorial (`StoryDefinition`)

### Perfiles y Cruces (`src/core/stats/`)
- El motor calcula de forma determinista:
  1. **Perfil por cada CSV cargado** (conteo, duración total, medias y medianas de *audio features*, % explícito, distribución de modo Mayor/Menor, tonalidades `Key 0..11`, décadas de lanzamiento, top artistas, top géneros y extremos).
  2. **Perfil Global deduplicado** por `Track URI` sobre el conjunto de la biblioteca cargada.
  3. **Cruces entre datasets** (si existen opcionales): porcentaje del CSV Principal presente en `Liked Songs` y en `Saved Albums`, delta de año mediano de lanzamiento, delta de *Valence*, *Energy*, *BPM*, *Explicit* y giro de géneros.

### Los 6 Capítulos de la Historia V1 (*"Tu Edición Off The Record"*)
Tono editorial intrínseco: lectura psicológica culta, directa y *sin filtros*, con ironía sutil sobre contradicciones reales de los datos. **Principio de disciplina visual:** cada capítulo prioriza la narrativa editorial + **1 pieza visual protagonista**, evitando sobrecarga de KPIs o telemetría de desarrollador; las distribuciones técnicas detalladas (12 tonalidades, histogramas de BPM/popularidad, volumen dB y rankings completos) viven en el **Modo Explorador**.
1. **El Archivo:** Escala humana, concentración de artistas, álbumes guardados (si hay `Saved Albums`) y picos históricos de guardado (si hay `Added At` válido).
2. **Tu ADN Sonoro:** Cuadrante interactivo *Valence* vs *Energy* como pieza central, acompañado de lectura emocional y notas de estudio solo cuando existan rasgos marcados (modo, presión sonora o pulso).
3. **El Contraste (*Underground* vs *Mainstream*):** Narrativa editorial + cara a cara protagonista entre el tema más oculto y el hit más masivo, seguido de las listas de extremos con sus artistas y cifras exactas.
4. **La Evolución:** Si hay `Liked Songs` + Principal, fidelidad frente a renovación, solo los giros reales (época, tono, géneros en ascenso/retirada) y comparativa visual sobria; si solo hay 1 CSV, arco por décadas.
5. **El Veredicto Off The Record:** Lectura psicológica final de la IA sobre contradicciones y obsesiones (o síntesis editorial directa en **Modo Base**, sin repetir bloques previos).
6. **Tarjetas Compartibles:** Generación de 3–4 láminas verticales `1080×1920` en PNG con identidad de marca y métricas verificadas.

---

## 5. Contrato BYOK, Privacidad y Seguridad (`WHEN / THEN`)

### Proveedores soportados en navegador
1. **Google Gemini** (`generativelanguage.googleapis.com`).
2. **OpenAI** (`api.openai.com`).
3. **Anthropic** (`api.anthropic.com` con cabecera `anthropic-dangerous-direct-browser-access: true`).
4. **Endpoint compatible con OpenAI** (para **Ollama** local `localhost` u **OpenRouter**).

### Reglas de Privacidad y Contrato del Payload
1. **Persistencia de clave:** `WHEN` el usuario introduce su API Key `THEN` se guarda en `sessionStorage` por defecto y se destruye al cerrar la pestaña; `WHEN` marca explícitamente *"Recordar en este navegador"* `THEN` se guarda en `localStorage`, ofreciendo en todo momento botón de borrado inmediato.
2. **Payload mínimo (`SummaryPayload`):** `WHEN` se realiza la petición al LLM `THEN` el cuerpo contiene únicamente estadísticas agregadas, top N artistas/géneros (p. ej. Top 10), distribuciones resumidas, deltas comparativos y hasta 5 pistas representativas por extremo (solo título, artista y métrica asociada). **Nunca** se incluyen filas completas, `Track URI`, `ISRC` ni `Added By`.
3. **Llamada única + validación `zod` + fallback:** `WHEN` se activa el Modo Off The Record `THEN` se ejecuta **1 única llamada JSON estructurada** que devuelve textos para los capítulos 1–5, el veredicto y las cápsulas del Modo Explorador en el idioma activo (`es` o `en`), además de un botón para regenerar todo. `WHEN` el proveedor falla (CORS, cuota, red) o la respuesta no pasa validación `zod` `THEN` la app muestra error accionable sin perder los CSVs cargados y mantiene operativo el **Modo Base**.
4. **Prevención XSS y CSP:** `WHEN` se renderizan títulos, artistas o narrativas de IA `THEN` se insertan como nodos de texto React (prohibido `dangerouslySetInnerHTML`); en producción se despliega cabecera CSP estricta.

---

## 6. Modo Explorador y Exportación PNG

- **Modo Explorador:** Acceso desde navegación superior una vez cargados los datos. Incluye buscador instantáneo, tabla ordenable, filtros combinados (dataset de origen, artista, género, década, rango BPM, rango popularidad), distribuciones técnicas detalladas (12 tonalidades y modo Mayor/Menor, histogramas de BPM y popularidad, volumen dB, rankings completos de artistas/géneros) y *scatter plot* interactivo (*Valence* vs *Energy*). Muestra las cápsulas interpretativas generadas por la IA (o resúmenes deterministas en Modo Base).
- **Exportación PNG:** Renderizado de plantillas dedicadas `1080×1920` (Resumen ADN, Contraste Underground/Mainstream, Veredicto Editorial) fuera de pantalla o en previsualización escalada y exportación a `.png` vía `html-to-image` tras esperar `document.fonts.ready`.
