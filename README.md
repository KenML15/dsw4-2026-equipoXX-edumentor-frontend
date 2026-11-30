# EduMentor Hub - Frontend SPA

Aplicación web (Single Page Application) de **EduMentor Hub**, plataforma de tutorías académicas entre pares.
Proyecto Integrador de **IF0009 - Desarrollo de Software IV** (Universidad de Costa Rica, Recinto de Paraíso, II Ciclo 2026).

## Tecnologías

- Angular 22 con componentes Standalone y Signals
- Formularios Reactivos fuertemente tipados
- Guardas funcionales (`CanActivateFn`) por sesión y por rol
- Interceptor HTTP funcional que adjunta `Authorization: Bearer <token>`
- Internacionalización dinámica Español / Inglés
- TypeScript y CSS3, con criterios de accesibilidad WCAG (objetivo: Lighthouse ≥ 90)

## Requisitos previos

- Node.js 20 o superior y npm
- Backend de EduMentor Hub en ejecución en `http://localhost:8080` (ver el README del repositorio backend)

## Ejecución local

1. Clonar el repositorio e instalar dependencias:

   ```bash
   git clone https://github.com/KenML15/dsw4-2026-equipoXX-edumentor-frontend.git
   cd dsw4-2026-equipoXX-edumentor-frontend
   npm install
   ```

2. Levantar el servidor de desarrollo:

   ```bash
   npm start
   ```

   (equivale a `ng serve`).

3. Abrir `http://localhost:4200` en el navegador.

La URL del backend está definida en los servicios de `src/app/core/services/`. Si el backend corre en otro puerto, hay que ajustarla ahí.

## Usuarios de prueba

Estos usuarios los crea el backend al arrancar. Todos usan la contraseña **`secret`**.

| Rol | Correo | Contraseña |
|---|---|---|
| ESTUDIANTE | `estudiante@ucr.ac.cr` | `secret` |
| TUTOR | `tutor@ucr.ac.cr` | `secret` |
| COORDINADOR | `coordinador@ucr.ac.cr` | `secret` |

## Funcionalidades por rol

| Pantalla | Ruta | Roles |
|---|---|---|
| Inicio de sesión / Registro | `/login`, `/register` | Público |
| Catálogo de materias | `/materias` | Todos (alta, edición y baja solo COORDINADOR) |
| Mis sesiones (acciones según estado y rol, recursos, evaluación) | `/sesiones` | Todos |
| Reservar tutoría | `/sesiones/nueva` | ESTUDIANTE |
| Matriz de disponibilidad del tutor | `/disponibilidad` | TUTOR, COORDINADOR |

Flujo de una tutoría: el estudiante reserva, el tutor acepta o rechaza, el tutor inicia y finaliza la sesión (dentro de la tolerancia horaria) y el estudiante la evalúa de 1 a 5 estrellas. Las reglas de negocio las valida el backend.

## Estructura

```
src/app/
├── core/
│   ├── guards/        authGuard y roleGuard
│   ├── interceptors/  Interceptor JWT
│   ├── models/        Interfaces TypeScript
│   ├── pipes/         Pipe de traducción
│   └── services/      Servicios HTTP, autenticación e i18n
├── features/
│   ├── auth/          Login y registro
│   ├── materias/      Catálogo de materias
│   ├── disponibilidad/ Matriz de horarios del tutor
│   └── sesiones/      Reserva, listado, recursos y evaluación
└── shared/components/ Barra de navegación
src/assets/i18n/       es.json y en.json
```

## Internacionalización

El idioma se cambia desde el botón **EN / ES** de la barra de navegación y se recuerda entre visitas. Las traducciones están en `src/assets/i18n/es.json` y `en.json` y se usan con el pipe `translate`.

## Accesibilidad

La interfaz incluye enlace para saltar al contenido, etiquetas asociadas a cada campo, mensajes de error con `role="alert"`, estados `aria-*` y foco visible. Para auditarla: abrir la aplicación en Chrome, DevTools → Lighthouse → categoría Accesibilidad.

## Comandos útiles

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm test` | Pruebas unitarias |

## Flujo de trabajo en Git

- Prohibido hacer commits directos a `main`.
- Cada tarea va en una rama propia (`feature/...`, `docs/...`).
- Integración a `main` solo mediante Pull Request aprobado por un compañero.
- Commits semánticos: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`.

## Equipo

| Integrante | Carné | Responsabilidad |
|---|---|---|
| _Nombre_ | _Carné_ | _Módulo_ |
| _Nombre_ | _Carné_ | _Módulo_ |
| _Nombre_ | _Carné_ | _Módulo_ |
| _Nombre_ | _Carné_ | _Módulo_ |