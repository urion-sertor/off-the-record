# Off The Record

> **Tu historia musical, medida al milímetro y sin filtros.**  
> Aplicación web 100 % *client-side* de *storytelling* musical, análisis de ADN acústico, Explorador interactivo de pistas/álbumes, tarjetas PNG verticales `1080×1920` y narrativa editorial opcional **BYOK (*Bring Your Own Key*)** a partir de CSVs de [Exportify](https://exportify.net/).

**Idioma:** Español · [Read in English](./README.md)  
**Demo en vivo:** [off-the-record.urion-sertor.workers.dev](https://off-the-record.urion-sertor.workers.dev/) (`incluye biblioteca de ejemplo en 1 clic — sin login de Spotify ni API Key`)

![Off The Record — Dossier Editorial](./docs/screenshots/story-dossier-desktop.png)

---

## Por qué existe este proyecto

Las herramientas de estadísticas musicales suelen caer en dos extremos:
- **Spotify Wrapped** es visual y viral, pero superficial y solo aparece una vez al año.
- **Stats.fm y hojas de cálculo** muestran cifras exactas, pero resultan frías y no explican las tensiones acústicas reales detrás de lo que escuchas.

**Off The Record** une ambos mundos **sin backend**, **sin subir archivos a ningún servidor** y con **coste `0 €` en tokens** para el creador:
1. **Motor estadístico determinista local (`src/core/`)**: parsea CSVs reales (y sucios) de Exportify en memoria del navegador, calcula perfiles acústicos exactos (*Valence × Energy*, BPM, presión sonora en dB, 12 tonalidades y modo Mayor/Menor, brecha *underground* vs *mainstream*, centroides de artistas y álbumes agrupados) y cruces entre bibliotecas (`Top` frente a `Liked Songs` y `Saved Albums`).
2. **Modo Off The Record opcional (BYOK)**: quien desee una lectura psicológica editorial puede conectar su propia clave de **Google Gemini**, **OpenAI**, **Anthropic Claude**, **OpenRouter** u **Ollama local** directamente desde el navegador. Solo se envía un `SummaryPayload` agregado e inspeccionable (~3–6 KB), nunca filas crudas, `Track URI`, `ISRC` ni `Added By`.
3. **Modo Base completo (gratis y sin clave)**: la historia en Dossier y en escenario Express de 5 escenas, el Explorador, el visor de álbumes y la exportación PNG `1080×1920` funcionan íntegramente en local sin ninguna API Key.

---

## Recorrido Visual

| Portada e Ingesta Multi-CSV (`ES / EN`) | Escenario Express de 5 Escenas (El Contraste) |
| :---: | :---: |
| ![Portada](./docs/screenshots/landing-desktop.png) | ![Escenario Express — Contraste](./docs/screenshots/story-express-desktop.png) |

| Explorador · Laboratorio Acústico (Vista Artistas) | Explorador · Ficha Deslizable de Álbum (ADN Acústico) |
| :---: | :---: |
| ![Explorador — Cuadrante de Artistas](./docs/screenshots/explorer-lab-artists-desktop.png) | ![Explorador — Ficha de Álbum](./docs/screenshots/explorer-albums-drawer-desktop.png) |

| Tarjetas Compartibles `1080×1920` PNG (`html-to-image`) | Vistas Móviles Responsivas (`360px`) |
| :---: | :---: |
| ![Estudio de Tarjetas PNG](./docs/screenshots/share-cards-desktop.png) | <img src="./docs/screenshots/story-mobile-360.png" alt="Historia móvil 360px" width="220" /> <img src="./docs/screenshots/explorer-mobile-360.png" alt="Explorador móvil 360px" width="220" /> |

---

## Arquitectura y Flujo de Privacidad BYOK

El repositorio aplica fronteras estrictas verificadas por ESLint (`eslint.config.js`): **`src/core/`** es TypeScript puro sin ninguna importación de React, APIs del DOM, `fetch` ni Web Storage.

```mermaid
flowchart LR
    CSV["CSVs de Exportify (File API local) o /demo/*.csv"]
    Parser["src/core/parser (PapaParse + reglas de limpieza)"]
    Stats["src/core/stats + stories (Perfiles, Cruces, StoryDefinition)"]
    ExplorerCore["src/core/explorer (Filtros, Álbumes, Centroides Artistas)"]
    UI["src/ui (Dossier, Express Stage, Explorador, Tarjetas PNG)"]
    Redactor["src/core/ai/privacyGuard (Solo SummaryPayload: 0 URIs / ISRCs / filas crudas)"]
    KeyStore["src/services/ai/keyStorage (sessionStorage por defecto / opt-in localStorage)"]
    Adapter["src/services/ai/adapters (Fetch directo en navegador + lista blanca CSP)"]
    Zod["src/core/ai/schema (Validación Zod v4 jitless + fallback Modo Base)"]
    LLM["Proveedor IA del usuario (Gemini / OpenAI / Anthropic / OpenRouter / Ollama)"]

    CSV --> Parser --> Stats
    Stats --> ExplorerCore --> UI
    Stats --> UI
    Stats --> Redactor --> Adapter
    KeyStore --> Adapter
    Adapter <-->|"Solo HTTPS permitido / localhost (CSP)"| LLM
    Adapter --> Zod --> UI
```

---

## Decisiones Técnicas Clave

### 1. Parser de Exportify blindado con TDD (`src/core/parser/`)
Los CSV reales de Exportify contienen casos borde que rompen parsers ingenuos. Cada regla está cubierta en Vitest con fixtures anonimizados reales:
- Limpieza de BOM UTF-8 (`\uFEFF`) antes de leer cabeceras para no corromper `Track URI`.
- División de artistas exclusivamente por `;` (nunca por `,`) para respetar nombres como `Tyler, The Creator`.
- Exclusión limpia de `Genres` vacíos (36–62 % de pistas reales) sin crear categorías ficticias, exponiendo `untaggedGenresRatio`.
- Cero imputación de `0` ante *audio features* ausentes, registrando la cobertura exacta `analyzedTracks / totalTracks`.
- Descarte de fechas centinela `1970-01-01` en `Added At` (patrón habitual en listas *Wrapped*).
- Parseo literal de fechas parciales `Release Date` (`YYYY` / `YYYY-MM`) como enteros sin desplazamientos UTC.
- Deduplicación por `Track URI` y agrupación de `Saved Albums` por `(Album Name, Release Date)`.

### 2. Contrato de Privacidad BYOK y CSP en Producción (`public/_headers`)
- **Llamada única JSON validada**: una sola petición rellena los capítulos 1–5, el arquetipo/espectros de contradicción y las cápsulas del Explorador en el idioma activo (`es` o `en`), validada con **Zod v4** y vuelta segura a Modo Base ante cualquier error HTTP, CORS o de esquema.
- **Defensa en profundidad**: el usuario puede inspeccionar el JSON exacto que saldrá antes de enviar nada desde el modal BYOK, y `assertOutboundAiPrivacy()` audita el cuerpo serializado justo antes del `fetch()`.
- **CSP estricta para Cloudflare Pages (`public/_headers`)**:
  - `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
  - `connect-src` restringido a `'self'`, Google Gemini, OpenAI, Anthropic, OpenRouter y `http://localhost:*` / `http://127.0.0.1:*` (Ollama local).
  - Zod v4 configurado con `z.config({ jitless: true })` para evitar el *probe* interno `new Function()` y garantizar **0 violaciones CSP** en producción.
- **Seguridad XSS**: todos los metadatos CSV y textos generados por IA se renderizan exclusivamente como nodos de texto React (cero `dangerouslySetInnerHTML`, cero `alert()`/`confirm()`/`prompt()`).

### 3. Presupuesto de Bundle y Rendimiento
- **Carga diferida real**: `StoryView`, `StoryStage`, `ExplorerView`, `ShareCardsView`, `ByokModal`, `csvLoader` (`papaparse`) y `ai/client` (`zod`) salen del bundle inicial de la portada mediante `React.lazy()`, *dynamic imports* y `codeSplitting.groups` en Vite 8 (Rolldown).
- **Portada ligera**: la carga inicial transfiere ~114 KB gzip de JS (`react` + shell de portada), sin descargar `recharts`, `framer-motion`, `zod`, `papaparse`, `html-to-image` ni `/demo/*.csv` hasta que el usuario interactúa.
- **Tipografías autoalojadas**: `@fontsource` WOFF2 (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`) elimina dependencias de CDNs externos y asegura fidelidad tipográfica exacta al exportar tarjetas PNG `1080×1920` tras `document.fonts.ready`.

### 4. Sistema Editorial y Accesibilidad (`DESIGN.md`)
- Dirección visual *Editorial Analógico Nocturno* (`#0D0C0B`, `#161412`, `#F2EDE4`, `#E2583E`, `#C8A25A`), evitando clichés SaaS oscuros, tarjetas anidadas y *glows* neón.
- Contraste WCAG AA verificado en textos legibles, etiquetas, placeholders, cifras tabulares, ejes de gráficas y tarjetas PNG.
- Hook reutilizable `useDialogA11y` con *focus trap*, cierre con `Escape`, bloqueo de scroll y restauración de foco en `ByokModal`, `AlbumDetailDrawer` y el visor ampliado de tarjetas.
- Cero desborde horizontal verificado en todas las vistas a `1280px` y `360px`.

---

## Stack Tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Framework y Build** | React 19, TypeScript (strict), Vite 8 (Rolldown), Tailwind CSS v4 |
| **Datos y Validación** | PapaParse, Zod v4 (`jitless`), motor estadístico puro en TypeScript |
| **Gráficas y Movimiento** | SVG interactivo propio (Cuadrante *Valence × Energy* y Centroides de Artistas), Recharts, Framer Motion |
| **Exportación PNG y Fuentes** | `html-to-image`, `@fontsource` (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`), `lucide-react` |
| **Tests y Seguridad** | Vitest (70 tests unitarios y de contrato), reglas de arquitectura ESLint, GitHub Actions CI + Gitleaks |
| **Despliegue** | Cloudflare Workers Static Assets / Pages (`public/_headers` con CSP y caché inmutable de assets) |

---

## Desarrollo Local

```bash
# Instalar dependencias
npm ci

# Levantar servidor local
npm run dev

# Puertas de calidad y contratos
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Documentación del Proyecto

- [SPEC.md](./SPEC.md) — Especificación V1, reglas `WHEN / THEN` del parser Exportify y contrato de privacidad BYOK.
- [DESIGN.md](./DESIGN.md) — Tokens visuales, sistema tipográfico y principios anti-*AI-slop*.
- [SLICES.md](./SLICES.md) — Hoja de ruta vertical (`S-01` a `S-06`).

---

## Licencia

Copyright © 2026 Oriol Torres (`urion-sertor`). **Todos los derechos reservados (*All Rights Reserved*).**

Este repositorio es público únicamente como pieza de portfolio técnico y caso de estudio. Puedes revisar el código fuente, la arquitectura y los tests, pero no se concede licencia para copiar, modificar, redistribuir ni utilizar comercialmente este software sin autorización expresa por escrito.
