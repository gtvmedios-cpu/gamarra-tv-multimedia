# Gamarra TV Multimedia

Portal web responsive para el ecosistema de medios Gamarra TV Multimedia. Incluye una portada renovada y una presentación de sus seis marcas: Gamarra TV, Gamarra TV Radio, San Alberto TV, San Alberto TV Radio, Zona Joven TV y La Voz de San Alberto.

## Estructura
- `index.html`: portada y presentación del ecosistema.
- `styles.css`: sistema visual responsive.
- `app.js`: navegación móvil e interacciones.
- `admin.html`: acceso administrativo con autenticación Supabase.
- `config.js`: Project URL y clave pública publishable.
- `noticias.html`, `programas.html`, `multimedia.html`: páginas informativas iniciales.
- `supabase-schema.sql`: esquema de referencia del proyecto.

## Vercel
Importa el repositorio en Vercel con Framework Preset **Other**, Build Command vacío y Output Directory `.`.

## Estado de integración
La autenticación de administrador se conecta a Supabase Auth y comprueba `profiles.rol = 'admin'`. El panel administrativo incluye operaciones CRUD para canales, emisoras, noticias, programas, podcasts, especiales, infantil y banners. Su funcionamiento requiere que existan las tablas indicadas en `supabase-schema.sql` y que las políticas RLS permitan las operaciones al rol `admin`. No ejecutes nuevamente los SQL si ya creaste las tablas; revisa primero el esquema real.

## Páginas y enlaces amigables
Cada sección principal tiene una página propia: `medios.html`, `senal.html`, `radio.html`, `noticias.html`, `programas.html`, `multimedia.html` y `contacto.html`. Cada una de las seis marcas también tiene su propia página HTML.
Las noticias se listan desde la tabla `noticias` de Supabase. Cada tarjeta enlaza a `/noticias/EL-SLUG`, y la página de detalle busca la noticia por su columna `slug`. Para que funcione, la tabla debe tener una columna `slug` única y una política RLS que permita leer noticias publicadas sin exponer borradores.
