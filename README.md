# Trawun Mapu Corretaje

Web bilingüe y administrador de terrenos, junto con la identidad visual de la corredora.

## Proyecto web

La versión actual está en `ChileLand/production/dist/`. Es una aplicación estática HTML, CSS y JavaScript. La carpeta conserva el nombre inicial del proyecto.

Para probarla desde la raíz del repositorio:

```sh
python -m http.server 8080 --directory ChileLand/production/dist
```

Abrir http://localhost:8080 y http://localhost:8080/admin/index.html.

El CMS de demostración guarda fichas y archivos en IndexedDB del navegador. La persistencia compartida, el almacenamiento externo y el acceso autenticado de administración están pendientes de integrar con Supabase y Cloudflare R2. Las propiedades e imágenes de muestra son ficticias.

## Marca y diseño

- `ChileLand/Trawun-Mapu-Pack/` contiene las versiones finales del logo, iconos, recursos de redes y manual de marca.
- `ChileLand/logos-trawun-mapu/` contiene las exploraciones del símbolo.
- `ChileLand/v2/` y `ChileLand/mockup.html` conservan los prototipos.
- Los scripts `build_logo_pack.py` y `build_brand_manual.py` generan los entregables de marca y requieren las dependencias y fuentes que usan sus importaciones.

## Publicación

El sitio existente está publicado en https://chileland.aliwenmillantu.chatgpt.site.
Su configuración está en `ChileLand/production/.openai/hosting.json`.

Este repositorio GitHub es el origen oficial del código y los archivos del proyecto. La sincronización de GitHub con Sites requiere un despliegue explícito. Las credenciales de Supabase, R2 y publicación se configuran como secretos del entorno de despliegue.
