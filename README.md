# Mi Economía Familiar — V4

Versión PWA preparada para iPhone.

## Qué cambia
- Conectada al Google Apps Script ya configurado.
- Corrige la fecha usando la fecha local del dispositivo, evitando desplazamientos por zona horaria.
- Incluye manifest, iconos y service worker para instalarse como app web en iPhone.
- Mantiene copia local de cada movimiento como respaldo.

## Importante
Para instalarla realmente en iPhone, estos archivos deben publicarse en una URL HTTPS. Abrir `index.html` localmente sirve para probar, pero no genera una app instalable accesible desde el iPhone.

## Publicación recomendada
Subir el contenido de esta carpeta a un hosting estático HTTPS (por ejemplo GitHub Pages). Luego abrir esa URL en Safari del iPhone y usar Compartir > Agregar a Inicio > Abrir como app web.
