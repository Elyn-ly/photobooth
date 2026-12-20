# Plantilla: Cabina de Fotos Navideña (Edición Visual Mejorada)

Esta plantilla mantiene toda la estética rosita pastel, los copos de nieve y destellos cayendo, la insignia superior de **Edición Especial Navidad** y el botón con relieve, pero organizada en carpetas limpias para que edites tus marcos y stickers en **Visual Studio Code**.

## Estructura de carpetas

```text
photobooth-navidad-v2/
├── index.html      -> Estructura de las pantallas y capa de nieve/destellos
├── styles.css      -> Fondo pastel, animaciones de caída y botones con relieve
├── config.js       -> ¡AQUÍ AGREGAS TUS MARCOS Y STICKERS!
├── app.js          -> Lógica de cámaras, partículas animadas y editor
├── marcos/         -> Guarda aquí tus marcos en PNG transparente
└── stickers/       -> Guarda aquí tus stickers en PNG transparente
```

## Cómo agregar tus marcos y stickers

1. **Marcos (`/marcos/`):** Diseña tu marco en PNG con los huecos transparentes (`600 x 1600 px` para `4cut`, `900 x 750 px` para `2x2`, `600 x 950 px` para `2cut` o `600 x 720 px` para `polaroid`) y cambia `image: null` por `image: "marcos/tu-marco.png"` en `config.js`.
2. **Stickers (`/stickers/`):** Guarda tus imágenes PNG transparentes en `stickers/` y agrégalas en `config.js` con `{ type: "image", src: "stickers/tu-sticker.png" }`.
