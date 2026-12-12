# Off The Record — Tu historia musical sin filtros

**Off The Record** es una aplicación web enfocada en el *storytelling* musical y el análisis profundo de hábitos de escucha. A diferencia de los resúmenes anuales genéricos o las apps de estadísticas puras, **Off The Record** combina el cálculo matemático exacto sobre los datos reales del usuario con la capacidad narrativa de su propia Inteligencia Artificial (modelo **BYOK: *Bring Your Own Key***), presentado en una experiencia visual cinematográfica.

---

## 1. La Propuesta de Valor

Las plataformas actuales tienen dos extremos que dejan un hueco enorme en medio:
* **Spotify Wrapped:** Muy visual y viral, pero superficial, limitado a un par de días al año y sin profundidad real sobre *cómo* suena tu música ni qué dicen tus patrones a lo largo del tiempo.
* **Stats.fm / Receiptify:** Datos precisos y listas ordenadas, pero presentados como tablas frías o recibos estáticos sin narrativa ni contexto emocional.

**Off The Record** une ambos mundos:
1. **Profundidad técnica real:** Analiza no solo qué artistas escuchas, sino la arquitectura sonora de tu biblioteca (tonalidad, modo mayor/menor, volumen en dB, compás, *Valence*, energía, BPM, popularidad media, evolución temporal y porcentaje de contenido explícito).
2. **Storytelling personalizado con IA:** No es un texto genérico. El sistema calcula tus métricas exactas en código y se las pasa a la IA elegida por el usuario (OpenAI, Gemini, Claude o modelos locales) para generar una lectura psicológica, un *roast* o un relato editorial sobre su identidad musical.
3. **Cero costes de tokens para el creador (BYOK):** Al permitir que el usuario conecte su propia API Key, el proyecto es sostenible desde el día uno sin limitar la longitud ni la profundidad de los *prompts*.

---

## 2. Arquitectura del MVP (Fase 1: 100 % *Client-Side* y CSV)

Para lanzar rápido, evitar bloqueos de aprobación de OAuth de Spotify y garantizar privacidad absoluta, el MVP funciona íntegramente en el navegador del usuario:

### Flujo de datos
1. **Entrada (Exportify CSV):**
   * Guía visual de 3 pasos en la *landing* para que el usuario exporte sus CSV desde **Exportify** (gratis, instantáneo y con las 25 columnas clave de Spotify: `Track URI`, `Genres`, `Release Date`, `Added At`, `Popularity`, `Explicit`, `Danceability`, `Energy`, `Key`, `Loudness`, `Mode`, `Speechiness`, `Acousticness`, `Instrumentalness`, `Liveness`, `Valence`, `Tempo`, `Time Signature`).
   * Archivos recomendados: *Liked Songs*, *Top del año / Playlist favorita* y *Saved Albums*.
2. **Motor de cálculo local (JavaScript / TypeScript):**
   * Lectura en memoria con **PapaParse** (los archivos nunca salen del dispositivo del usuario).
   * Agregación exacta: medias, medianas, extremos (canción más *underground* vs. más *mainstream*, BPM mínimo y máximo), cruces entre bibliotecas (qué porcentaje de tu Top anual ya estaba en tus *Me gusta*) y evolución por años/meses.
3. **Capa de IA (Opcional / Desbloqueable):**
   * **Modo Base (Gratis, sin API Key):** Gráficas interactivas, tarjetas de ADN sonoro y datos curiosos calculados en local.
   * **Modo Off The Record (Con API Key del usuario):** Se envía **únicamente el JSON resumen** con las estadísticas agregadas (nunca las miles de filas crudas) al proveedor de IA elegido por el usuario para generar la narrativa, el veredicto y los comentarios en cada pantalla.

---

## 3. Experiencia de Usuario y Módulos

### A. Modo *Scrollytelling* (La experiencia cinematográfica)
Una secuencia vertical interactiva (estilo *stories* o ensayo visual con animaciones fluidas) dividida en capítulos:
1. **El Archivo:** Cuántas canciones tienes, cuántos álbumes completos guardas y en qué años/meses tuviste tus mayores picos de acumulación.
2. **Tu ADN Sonoro:** Tu perfil técnico real (*Valence* vs. *Energy*, BPM medio, proporción de modo menor frente a mayor, volumen medio en dB y tonalidades dominantes).
3. **El Contraste (*Underground* vs. *Mainstream*):** Tus extremos de popularidad (ej. convivir con temas de popularidad 10 y hits de 93).
4. **La Evolución:** Cómo ha cambiado tu gusto entre tu histórico de *Me gusta* y tu año actual (año de lanzamiento mediano, subida o bajada de *Explicit*, cambio de géneros).
5. **El Veredicto Off The Record:** La lectura final de la IA sobre tu personalidad musical, tus contradicciones y tus obsesiones.
6. **Tarjetas Compartibles:** Botón para exportar 3 o 4 tarjetas verticales en alta resolución listas para Instagram Stories o X.

### B. Modo Explorador (Estilo Stats.fm + Comentarios IA)
Una vista secundaria tipo *dashboard* para quienes quieren bucear en sus datos:
* Tablas ordenables y filtros por artista, género, década, BPM o popularidad.
* Pequeñas cápsulas de texto generadas por la IA junto a cada bloque explicando el porqué de esos números.

---

## 4. Roadmap de Evolución

### Fase 1: Validación (MVP)
* Subida de CSVs de Exportify + procesamiento 100 % local.
* Integración BYOK (Gemini / OpenAI / Anthropic).
* *Scrollytelling* de 6 capítulos + exportación de tarjetas en PNG.

### Fase 2: La Competencia Directa (OAuth + Historial)
* **Login con Spotify (OAuth):** Conexión directa sin exportar CSVs manualmente (una vez validado el producto y aprobada la app en producción por Spotify).
* **Soporte para el paquete oficial de privacidad de Spotify (`StreamingHistory`):** Cruzar el historial de reproducción minuto a minuto (horas del día, repeticiones reales, rachas) con los metadatos acústicos.
* **Sincronización continua:** Seguimiento mensual/anual para ver cómo evoluciona tu perfil en tiempo real.

---

## 5. Stack Tecnológico Recomendado

* **Frontend & Framework:** Next.js (App Router) o Vite + React + TypeScript.
* **Estilos y Animación:** Tailwind CSS + Framer Motion (para transiciones de *scrollytelling*) + Lucide Icons.
* **Procesamiento de datos:** PapaParse (lectura rápida de CSV en cliente).
* **Visualización:** Recharts o Tremor / D3 ligero para las gráficas de evolución y radar sonoro.
* **Exportación de tarjetas:** `html-to-image` o Canvas API para generar imágenes compartibles al instante.
* **Llamadas a IA:** SDKs ligeros o *fetch* directo desde el cliente hacia las APIs de OpenAI, Google Gemini o Anthropic usando la clave introducida por el usuario (guardada solo en `sessionStorage` o `localStorage` bajo su control).