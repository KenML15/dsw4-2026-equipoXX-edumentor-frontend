# EduMentor Hub - Frontend SPA

Aplicación Single Page Application (SPA) desarrollada en **Angular Standalone** para la plataforma universitaria de tutorías académicas **EduMentor Hub** (**IF0009 - Desarrollo de Software IV**, Universidad de Costa Rica, Recinto de Paraíso, II Ciclo 2026).

## Tecnologías Utilizadas

- **Framework:** Angular 22 (Standalone Components, Signals, Reactive Forms tipados, Lazy Loading)
- **Lenguaje y Estilos:** TypeScript y CSS3 con contraste WCAG
- **Seguridad en Cliente:** Interceptor HTTP funcional (`HttpInterceptorFn`) para inyección automática de `Authorization: Bearer <token>` y guardas de ruta funcionales (`authGuard`, `roleGuard` con `CanActivateFn`)
- **Internacionalización (i18n):** Cambio dinámico en caliente entre Español (`ES`) e Inglés (`EN`) respaldado por `src/assets/i18n/es.json` y `src/assets/i18n/en.json`
- **Accesibilidad:** Auditoría Google Lighthouse con **100/100 en accesibilidad** en las 7 vistas principales (ver [AUDITORIA_LIGHTHOUSE.md](./AUDITORIA_LIGHTHOUSE.md))
- **Pruebas:** Vitest + Angular TestBed

## Requisitos Previos

- Node.js 20+ y npm
- Backend de EduMentor Hub ejecutándose localmente en `http://localhost:8080` ([dsw4-2026-equipoXX-edumentor-backend](https://github.com/KenML15/dsw4-2026-equipoXX-edumentor-backend))

## Ejecución Local

1. **Clonar el repositorio e instalar dependencias:**

   ```bash
   git clone https://github.com/KenML15/dsw4-2026-equipoXX-edumentor-frontend.git
   cd dsw4-2026-equipoXX-edumentor-frontend
   npm install
   ```

2. **Iniciar el servidor de desarrollo:**

   ```bash
   npm start
   ```

   *(En PowerShell de Windows, si las políticas de ejecución bloquean `npm.ps1`, ejecutar `npm.cmd install` y `npm.cmd start`.)*

3. **Abrir la aplicación en el navegador:**

   Navega a `http://localhost:4200`.

## Compilación y Pruebas

- **Compilar para producción:**

  ```bash
  npm run build
  ```

- **Ejecutar pruebas unitarias (Vitest):**

  ```bash
  npm test -- --watch=false
  ```

## Usuarios de Prueba

Con el backend levantado (`data.sql` cargado automáticamente en H2), puedes iniciar sesión con cualquiera de los tres roles usando la contraseña **`secret`**:

| Rol | Correo | Contraseña | Vistas principales habilitadas |
| :--- | :--- | :--- | :--- |
| **Estudiante** | `estudiante@ucr.ac.cr` | `secret` | Catálogo de materias, Reservar sesión, Mis sesiones, Detalle/Recursos y Evaluación de tutor |
| **Tutor** | `tutor@ucr.ac.cr` | `secret` | Catálogo de materias, Matriz de disponibilidad semanal, Mis sesiones y Detalle/Recursos |
| **Coordinador** | `coordinador@ucr.ac.cr` | `secret` | Gestión CRUD de materias, Gestión de disponibilidad de tutores y Mis sesiones (vista administrativa) |

## Rutas Principales

- `/login` y `/register` — Autenticación y registro de cuentas
- `/materias` — Catálogo de materias (lectura para todos; alta/edición/eliminación solo para `COORDINADOR`)
- `/disponibilidad` — Matriz semanal Días × Horas (`TUTOR` y `COORDINADOR`)
- `/sesiones/reservar` — Formulario de reserva de sesiones (`ESTUDIANTE`)
- `/sesiones` — Vista "Mis sesiones" con acciones según rol y estado
- `/sesiones/:id` — Detalle de sesión, recursos de estudio, evaluación por estrellas accesibles y perfil del tutor

## Documentación Adicional

- [Auditoría de Accesibilidad Lighthouse](./AUDITORIA_LIGHTHOUSE.md)
- [Diagrama de Clases del Frontend](./docs/diagrama-clases-frontend.png)
