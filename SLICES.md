# SLICES.md — Plan de Entrega Vertical (V1)

> **Regla operativa (`ROADMAP_PROYECTOS.md`):** `1 slice = 1 sesión limpia`. Ningún slice visual se construye saltándose el contrato de `src/core/`, y el TDD (`Vitest`) es obligatorio en lógica pura pero **no** en CSS, layout, Framer Motion ni exportación PNG.

---

## 1. Progreso

| Slice | Título | Estado | Foco Principal |
| :--- | :--- | :--- | :--- |
| **S-01** | Esqueleto, Parser Exportify y Demo Anonimizada | `Completado` | *Walking skeleton*, CI y parser TDD con casos sucios reales |
| **S-02** | Motor Estadístico, Cruces y `StoryDefinition` | `Completado` | Métricas exactas, deltas y contrato extensible de historias |
| **S-03** | Landing, Ingesta Multi-CSV y Scrollytelling Modo Base | `Completado` | Guía Exportify, ES/EN, capítulos 1–5 en Modo Base (`DESIGN.md`) |
| **S-04** | Capa BYOK, Contrato Privacidad y Veredicto IA | `Completado` | Adaptadores Gemini/OpenAI/Anthropic/Ollama, redacción y Zod |
| **S-04b** | Experiencia Cinemática por Escenas (Estilo Wrapped) | `Completado` | *Stage* `100dvh` tipo Stories, contadores, explosión SVG y reveal teatral |
| **S-05** | Modo Explorador Interactivo y Tarjetas PNG | `Completado` | Tabla/filtros/scatter + láminas `1080×1920` con `html-to-image` |
| **S-05b** | Visor de Álbumes, Vista Artistas y Re-enfoque Story | `Completado` | Pestaña/drawer de álbumes, toggle `Artistas \| Pistas` y Story ágil conectada al Explorador |
| **S-06** | Pulido `impeccable`, CSP y Despliegue Cloudflare | `Completado` | Auditoría `360px`, headers CSP, Lighthouse y `README.md` |

---

## 2. Mapa de Dependencias

```mermaid
flowchart LR
    S01["S-01: Esqueleto y Parser TDD"]
    S02["S-02: Motor Estadístico y Stories"]
    S03["S-03: Ingesta y Scrollytelling Base"]
    S04["S-04: BYOK y Veredicto IA"]
    S04b["S-04b: Stage Cinemático Wrapped"]
    S05["S-05: Explorador y Tarjetas PNG"]
    S05b["S-05b: Álbumes, Artistas y Story Ágil"]
    S06["S-06: Pulido, CSP y Deploy"]

    S01 --> S02
    S02 --> S03
    S03 --> S04
    S04 --> S04b
    S04b --> S05
    S05 --> S05b
    S05b --> S06
```

---

## 3. Definición de Slices

### S-01 — Esqueleto, Parser Exportify Blindado y Demo Anonimizada
- **Valor entregable:** Proyecto inicializado (`git init`, Vite + React + TypeScript strict, Tailwind CSS, ESLint, Vitest, GitHub Actions CI y config `gitleaks`), con parser Exportify en `src/core/parser/` probado contra casos reales y pack de demo anonimizado en `public/demo/`.
- **Alcance:**
  - Setup base + scripts `dev`, `typecheck`, `lint`, `test`, `build` + workflow `.github/workflows/ci.yml`.
  - Script único de saneamiento local para generar `public/demo/` (~150–300 KB sin `Added By`) y `tests/fixtures/` reducidos desde `csv-examples/`.
  - Parser PapaParse puro en `src/core/parser/` aplicando todas las reglas `WHEN/THEN` de `SPEC.md` (BOM UTF-8, columnas obligatorias, `;` en artistas con coma, géneros vacíos, features vacías, `Added At = 1970-01-01`, `Release Date` parcial `YYYY`, deduplicación y agrupación de `Saved Albums`).
  - Pantalla mínima de verificación (*walking skeleton*) que permite cargar la demo por `fetch` y muestra el conteo parseado.
- **Gate del slice:**
  - TDD `Vitest` en verde cubriendo todos los casos borde del parser con fixtures reales anonimizados.
  - `npm run typecheck && npm run lint && npm test && npm run build` en verde.

---

### S-02 — Motor Estadístico, Cruces y `StoryDefinition`
- **Valor entregable:** Capa `src/core/stats/` y `src/core/stories/` capaz de transformar cualquier combinación válida de CSVs (1 obligatorio + opcionales) en perfiles métricos exactos, cruces inter-archivo y el `SummaryPayload` tipado para la historia V1.
- **Alcance:**
  - Perfiles independientes por dataset + perfil Global deduplicado por `Track URI`.
  - Cálculos deterministas: medias/medianas de audio features (con `analyzedTracks / totalTracks`), tonalidades (`Key` + `Mode`), volumen en dB, picos temporales excluyendo fechas `1970`, top artistas/géneros con `untaggedGenresRatio`, extremos de popularidad/BPM.
  - Cruces `Principal vs Liked Songs / Saved Albums` y modo de respaldo por décadas si solo existe 1 CSV.
  - Abstracción `StoryDefinition` (donde cada historia define su tono y fuentes por capítulo) + implementación de la historia insignia V1 (`off-the-record-edition`) + constructor del `SummaryPayload` agregado.
- **Gate del slice:**
  - TDD `Vitest` en verde validando medias, medianas, agrupación de álbumes con *featurings*, cobertura de nulos y deltas de cruce.
  - Cero importaciones de React, DOM o `fetch` dentro de `src/core/`.

---

### S-03 — Landing, Ingesta Multi-CSV y Scrollytelling Modo Base (`ES` / `EN`)
- **Valor entregable:** Experiencia web completa sin API Key (**Modo Base**) fiel a `DESIGN.md`: portada editorial, guía de Exportify en 3 pasos, carga multi-CSV, demo en 1 clic, selector `ES / EN` y los capítulos 1–5 interactivos en *Scrollytelling*.
- **Alcance:**
  - Sistema de tokens tipográficos/color y diccionarios `es` / `en`.
  - Portada con guía visual Exportify, dropzone principal obligatorio + dropzones opcionales (`Liked Songs`, `Saved Albums`, playlists extra con selector de rol) + botón **"Probar con biblioteca de ejemplo"**.
  - Estados claros `loading / empty / error` (cero `alert()`).
  - Capítulos 1–5 con Framer Motion centrados en narrativa editorial + 1 pieza visual protagonista por capítulo (picos de archivo, cuadrante *Valence* vs *Energy*, duelo de contraste y evolución), usando síntesis determinista editorial en Capítulo 5 cuando no haya clave BYOK.
- **Gate del slice:**
  - `typecheck + lint + test + build` en verde.
  - Revisión manual en navegador a `360px` (móvil) y escritorio (`1280px+`) comprobando ausencia de desbordes, contraste correcto y flujo completo con la demo de 1 clic en `ES` y `EN`.

---

### S-04 — Capa BYOK, Contrato de Privacidad y Veredicto IA
- **Valor entregable:** Desbloqueo del **Modo Off The Record** con clave propia del usuario desde el navegador, en una única llamada JSON validada, con garantía estricta de privacidad y *fallback* seguro a Modo Base.
- **Alcance:**
  - Adaptadores en `src/services/ai/`: Google Gemini, OpenAI, Anthropic (`anthropic-dangerous-direct-browser-access: true`) y endpoint compatible OpenAI (Ollama local / OpenRouter).
  - Gestor de clave (`sessionStorage` por defecto, checkbox opt-in a `localStorage` y botón de borrado inmediato).
  - Constructor de prompt bilingüe (`es`/`en`) usando el tono propio definido en `StoryDefinition` + esquema `zod` para la respuesta única (textos de capítulos 1–5, veredicto final y cápsulas del Explorador) + botón de regenerar.
  - Activación/cambio de clave sin perder los CSVs ya cargados en memoria y renderizado seguro como texto plano (cero `dangerouslySetInnerHTML`).
- **Gate del slice:**
  - TDD `Vitest` obligatorio de **contrato y privacidad**: verificar que el `SummaryPayload` jamás contiene `Track URI`, `ISRC`, `Added By` ni filas crudas; tests de validación `zod` y manejo de respuestas malformadas/errores HTTP con *fetch* mockeado.
  - Prueba real manual en navegador con una clave válida (y simulación de clave errónea verificando vuelta limpia a Modo Base).

---

### S-04b — Experiencia Cinemática por Escenas (Estilo Wrapped)
- **Valor entregable:** Transformación del Modo Historia en una experiencia teatral a pantalla completa tipo Stories (*Wrapped* bajo dirección estética analógica de `DESIGN.md`), con barra de progreso superior, navegación clic/teclado/swipe y toggle instantáneo `Escenas / Lectura`.
- **Alcance:**
  - Primitivas cinéticas (`AnimatedCounter`, `MaskedLineReveal`, `VinylGrooveBackdrop` giratorio y pulso sincronizado al BPM real) respetando `prefers-reduced-motion`.
  - 7 escenas coreografiadas con `AnimatePresence`: Portada cinética, El Archivo con contador heroico + callouts, ADN Sonoro con explosión radial de puntos en el cuadrante + consola BPM/VU, El Contraste en duelo *split-screen* con choque animado, La Evolución con rasgo pivote iluminado, **Reveal teatral con suspense** del Arquetipo y Radiografía Final con espectros de contradicción.
  - Compatibilidad íntegra en **Modo Base** y potenciado en **Modo Off The Record (IA)** con toggle `IA / Base` en vivo y diseño responsivo `360px` / escritorio.
- **Gate del slice:**
  - `typecheck + lint + test + build` en verde.
  - Revisión interactiva en navegador a escritorio (`1280px+`) y móvil (`360px`) verificando transiciones fluidas entre las 7 escenas, explosión del cuadrante, reveal del arquetipo y cero desbordes horizontales.

---

### S-05 — Modo Explorador Interactivo y Tarjetas Compartibles PNG
- **Valor entregable:** Segunda vista completa (**Modo Explorador**) para bucear en los datos con cápsulas IA y el **Capítulo 6** de exportación de tarjetas verticales en alta resolución para redes.
- **Alcance:**
  - Vista Explorador (`Src` tab/navegación superior): buscador, tabla ordenable, filtros combinados (dataset, artista, género, década, BPM, popularidad), distribuciones técnicas detalladas (12 tonalidades, BPM, popularidad, volumen dB) y *scatter plot* interactivo (*Valence* vs *Energy*) con tooltips limpios y cápsulas interpretativas (IA o base).
  - Capítulo 6 (*Tarjetas Compartibles*): 3–4 plantillas verticales `1080×1920` acordes a `DESIGN.md` (Resumen ADN, Contraste, Veredicto Off The Record) exportables a `.png` vía `html-to-image` esperando `document.fonts.ready`.
- **Gate del slice:**
  - `typecheck + lint + test + build` en verde.
  - Verificación manual descargando los PNG generados (comprobando tipografías cargadas, sin cortes de texto y legibilidad con nombres largos) y comprobación del Explorador en `360px` y escritorio.

---

### S-05b — Visor de Álbumes, Vista Artistas en Cuadrante y Re-enfoque Editorial de Story
- **Valor entregable:** Evolución de producto nacida del uso real de S-05: protagonismo del visor de álbumes sobre toda la biblioteca, vista alternativa por artistas en el cuadrante emocional y una experiencia `Story` más ágil y conectada con el Explorador.
- **Alcance:**
  - **Visor de Álbumes (Opción C):** 4.ª sub-pestaña `Álbumes` en el Explorador agrupando todos los discos presentes en cualquier CSV (con filtros rápidos *Todos / ≥ 3 pistas / Guardados* y ADN acústico propio por disco) + ficha/drawer deslizable accesible haciendo clic en cualquier nombre de álbum desde `Pistas`, `Álbumes` o `Rankings`.
  - **Toggle `Artistas | Pistas` en el cuadrante *Valence × Energy*:** vista alternativa opt-in en el Explorador que proyecta tus artistas principales en su media acústica (burbujas proporcionales al nº de pistas con salto directo a filtrar ese artista), manteniendo intacta la vista base de pistas.
  - **Re-enfoque de `Story` (híbrido Express + Dossier conectado):** reducir repetición frente al Explorador centrando la narrativa en el arquetipo, las contradicciones reales, el contraste y el veredicto (IA/Base) con enlaces directos *"Comprobar en Explorador"* ya prefiltrados.
- **Gate del slice:**
  - TDD `Vitest` en verde para agregación de álbumes y burbujas de artistas en `src/core/explorer/`.
  - `typecheck + lint + test + build` en verde y revisión manual a `360px` y escritorio.

---

### S-06 — Pulido Visual (`impeccable`), Seguridad CSP y Despliegue Cloudflare Pages
- **Valor entregable:** Aplicación lista para producción pública en **Cloudflare Pages** con auditoría de accesibilidad, rendimiento y documentación de portfolio.
- **Alcance:**
  - Revisión anti-*AI-slop* (contraste WCAG, jerarquía tipográfica, espaciado y simplificación visual en todas las vistas a `360px` y escritorio).
  - Archivo `public/_headers` para Cloudflare Pages con **CSP** (`connect-src` restringido a origen, APIs BYOK soportadas y `localhost`), `X-Content-Type-Options: nosniff` y `Referrer-Policy`.
  - Meta tags OpenGraph / SEO + revisión de presupuesto de bundle y Lighthouse (comprobando carga diferida de `public/demo/`).
  - `README.md` pensado para reclutadores (captura/GIF, enlace a Live Demo, diagrama de arquitectura BYOK y decisiones técnicas).
- **Gate del slice:**
  - CI completo en verde + `gitleaks` sin hallazgos.
  - Deploy verificado en Cloudflare Pages probando demo en 1 clic, idioma `ES`/`EN`, exportación PNG y errores controlados en navegador móvil y escritorio.
