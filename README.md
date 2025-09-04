# wc-technicaltest

Proyecto de prueba técnica utilizando **Web Components** + **Vite**.

## Requisitos

- [Node.js](https://nodejs.org/) (se recomienda instalarlo con [nvm](https://github.com/nvm-sh/nvm))
- La versión de Node se especifica en el archivo `.nvmrc`

```bash
nvm use
```

## Instalación

```bash
npm install
```

## Desarrollo

Inicia el servidor de desarrollo con Vite:

## Cambios Recientes (2025-09-04)

- Se implementa el componente MetricsCard para mostrar estadísticas de GitHub
- Se actualizan las dependencias del proyecto
- Se realizan mejoras en el componente SearchInput
- Cancelación con AbortController bien testeada
- Test de search-input o metrics-card
- Evento search correcto
- MetricsCard con estados loading/error/empty
- UX (accesible, responsive)

### Limpieza de código

- Eliminó todos los comentarios en línea del código para mejorar la legibilidad
- Simplificó el código de comunicación con la API
- Mejoró la organización y mantenibilidad del código

### Decisiones de diseño

1. **Eliminación de comentarios**:

   - Eliminó los comentarios redundantes que describían lo que el código estaba haciendo
   - Mantuvo solo los comentarios esenciales que explican lógica de negocio compleja
   - Mejoró los nombres de variables y funciones para que el código sea más auto-documentado

2. **Comunicación con la API**:

   - Simplificó las llamadas fetch y el manejo de errores
   - Mejoró la seguridad con interfaces de TypeScript
   - Una mejor separación de responsabilidades entre componentes y la obtención de datos

3. **Estructura de componentes**:
   - Mejoró la composición de componentes
   - Una mejor gestión del estado entre componentes padre e hijo
   - Más consistencia en el manejo de eventos

## Development

```bash
npm run dev
```

## Scripts disponibles

- `npm run dev` → Levanta el proyecto en modo desarrollo
- `npm run build` → Genera la build de producción
- `npm run preview` → Sirve la build para pruebas locales

---
