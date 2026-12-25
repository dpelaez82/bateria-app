# BaterIA

PWA instalable para aprender batería (electrónica o acústica) desde cero, con método por niveles,
metrónomo con entrenador de tempo y backing tracks generados en el propio móvil.

## Qué incluye (MVP)
- **Ruta de 5 niveles**; niveles 1 (Fundamentos) y 2 (Grooves básicos) completos: 13 lecciones, 31 ejercicios.
- **Rejilla de batería animada** con conteo ("1 e y a"), manos (R/L) y patrón guía sintetizado.
- **Postura y técnica**: dibujos propios (SVG) de postura, agarre, golpe, pedales y mapa de la batería,
  dentro de las lecciones y en `#tecnica`. El mapa sigue cada ejercicio mientras suena.
- **Entrenador de tempo**: "✓ Limpio" 3 veces seguidas sube 5 BPM; modo automático +2 BPM cada 4 compases.
- **Jam**: banda virtual (rock, pop, balada, blues shuffle, funk-pop) en bucle o canción completa
  (intro, estrofas, estribillos, final) con indicación de sección y cambio próximo.
- **Canciones**: lista de enlaces de YouTube (versiones drumless) con velocidad ajustable; en Android se añaden desde Compartir. Necesita internet.
- **Metrónomo**: subdivisiones, acento, tap tempo, pulso interno (2 compases sí / 2 no) y subida automática.
- **Progreso**: racha, minutos por día, mejor tempo por ejercicio, copia de seguridad en JSON.
- **Pantalla siempre encendida** mientras la app está a la vista (Screen Wake Lock); al salir, el móvil se apaga como siempre.
- El resto funciona sin conexión. Todo el audio se sintetiza con Web Audio: sin muestras ni canciones con derechos.

## Desarrollo
```bash
npm install
npm run dev      # servidor local
npm run build    # genera dist/
```
`dist/` se puede publicar tal cual en GitHub Pages o cualquier hosting estático (usa rutas relativas).

## Estructura
- `src/components/figures/` dibujos de postura y técnica
- `src/music/` motor de audio (scheduler), batería y banda sintetizadas, estilos y formas de canción
- `src/data/lessons.ts` contenido de niveles, lecciones y ejercicios
- `src/store/progress.ts` progreso en localStorage
- `src/store/songs.ts` lista de canciones en localStorage
- `src/pages/` pantallas
