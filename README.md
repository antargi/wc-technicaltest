# wc-technicaltest — Web Components + Vite

Frontend de la prueba técnica: **Web Components** (sin React/Vue), **Vite** y consumo del backend propio (`/profiles`, `/metrics`) para mostrar perfil y tarjeta de métricas.

## Formas de ejecución

Este proyecto se puede levantar de dos maneras:

- **Docker (recomendada para evaluación/entorno homogéneo)**: no requiere Node instalado en tu máquina.
- **Tradicional (Node local)**: útil para desarrollo diario más rápido.

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `VITE_API_BASE_URL` | URL base del backend (por defecto `http://localhost:3000`) |

Puedes crear un `.env` en la raíz:

```env
VITE_API_BASE_URL=http://localhost:3000
```

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo (Vite) |
| `npm run build` | Typecheck + build de producción |
| `npm run preview` | Sirve la build localmente |
| `npm run test` | Tests unitarios (Vitest) |
| `npm run test:watch` | Vitest en modo watch |

## Opción 1: Docker

En la raíz del proyecto:

```bash
docker compose up --build
```

Abre `http://localhost:5173`.

`docker-compose` monta un volumen en `node_modules`. Si ves `vitest: not found` al ejecutar `npm run test` dentro del contenedor, el volumen quedó sin devDependencies: vuelve a instalar o bórralo y reconstruye:

`docker-compose` monta un volumen en `node_modules`. Si ves `vitest: not found` al ejecutar `npm run test` dentro del contenedor, el volumen quedó sin devDependencies: vuelve a instalar o bórralo y reconstruye:

```bash
docker compose exec app npm ci
# o, si sigue fallando:
docker compose down -v
docker compose up --build
```

## Opción 2: Node local (tradicional)

Requisitos:

- Node.js 22 (ver `.nvmrc`)

```bash
nvm use
npm install
npm run dev
```

Si tu entorno usa un registry privado y falla la instalación, puedes forzar el registry público en este proyecto (ya hay un `.npmrc` con `registry=https://registry.npmjs.org/`).

Abre la URL que indique Vite (habitualmente `http://localhost:5173`).

## Tests

Los tests del componente de búsqueda (`search-input`) usan **Vitest** + **happy-dom** (DOM ligero). Cubren flujo feliz, error 404 y **AbortController** al cambiar de búsqueda.

```bash
npm run test
```

## Funcionalidad

- Búsqueda con debounce; peticiones a `/profiles/:user` y luego `/metrics/:user`.
- Eventos personalizados (`user-info`, `metrics-info`, `loading`, etc.) consumidos por la vista principal.
- CORS: el backend debe permitir el origen del front (p. ej. `http://localhost:5173`).

## Entrega (fork + MR)

El enunciado pide **fork** del repo original, **rama** de feature y **Merge Request** con descripción y capturas o GIF del funcionamiento.
