# Mikveh Spa — Sitio Web

Sitio web institucional de Mikveh Spa: masoterapia, depilación y tratamientos de belleza.

## Estructura

```
mikveh_web/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── main.js
├── data/
│   └── services.json     # Catálogo temporal (placeholder de la futura API)
└── assets/
    └── services/          # Ilustraciones placeholder por categoría
```

## Catálogo de servicios (dato temporal)

`data/services.json` alimenta tanto el carrusel del catálogo como el select
"Servicio de interés" del formulario de contacto. Es un archivo temporal:
cuando la app interna de administración de servicios esté lista, este archivo
se reemplaza por una llamada a la API real (ver `js/main.js`, función
`cargarServicios()`, único punto que hay que tocar para el cambio).

## Cómo correr el sitio en local

El sitio usa `fetch()` para leer `data/services.json`, por lo que **no
funciona abriendo `index.html` directamente con doble clic** (los navegadores
bloquean `fetch` sobre `file://`). Levanta un servidor estático simple:

```bash
# Opción 1 — Python
python -m http.server 8000

# Opción 2 — Node
npx serve .
```

Luego visita `http://localhost:8000`.

## Flujo de ramas

- `master` — rama estable.
- `develop` — rama de integración, se trabaja aquí.
- `feature/*` — una rama por funcionalidad, se mergea a `develop` al terminar.
