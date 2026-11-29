# Gamarra TV Multimedia

Sitio web inicial independiente, preparado para publicar en Vercel desde GitHub.

## Archivos
- `index.html`: página principal.
- `styles.css`: diseño adaptable a computadores, tabletas y móviles.
- `app.js`: menú móvil e interacciones iniciales.
- `admin.html`: pantalla preliminar de acceso administrativo.
- `noticias.html`, `programas.html`, `multimedia.html`: páginas iniciales independientes.

## Publicación en Vercel
1. Descarga y descomprime el ZIP.
2. Sube el contenido de esta carpeta al repositorio `gamarra-tv-multimedia`.
3. En Vercel, importa ese repositorio.
4. Framework Preset: **Other**. Build Command: vacío. Output Directory: `.`.
5. Pulsa Deploy.

## Próximo paso: Supabase
Este primer paquete es la interfaz visual. No contiene credenciales ni conexión activa a Supabase. En el siguiente paso se preparará el esquema SQL, autenticación, tablas y almacenamiento para noticias, canales, emisoras, programas, banners y multimedia.

## Personalización
El logo se carga desde la URL entregada por el usuario. El reproductor de TV y las emisoras quedan como espacios de integración hasta configurar sus respectivas URL de transmisión.
