# Auditoría Lighthouse

Fecha de ejecución: 2026-11-28
Versión de Lighthouse: 12.8.2
Categoría medida: accesibilidad

Las rutas se auditaron sobre el build de navegador servido localmente. Las vistas protegidas se probaron con una sesión de prueba del rol indicado; no se incluyeron credenciales ni tokens en los reportes.

| Vista | Ruta | Contexto | Accesibilidad |
|---|---|---|---:|
| Iniciar sesión | `/login` | Público | 100/100 |
| Registro | `/register` | Público | 100/100 |
| Materias | `/materias` | Estudiante | 100/100 |
| Disponibilidad | `/disponibilidad` | Tutor | 100/100 |
| Reservar sesión | `/sesiones/reservar` | Estudiante | 100/100 |
| Mis sesiones | `/sesiones` | Estudiante | 100/100 |
| Detalle de sesión y evaluación | `/sesiones/3` | Estudiante | 100/100 |

Todas las rutas terminaron en la URL solicitada y obtuvieron 100/100 en accesibilidad. Esta auditoría no midió rendimiento, buenas prácticas ni SEO.

Para repetirla, iniciar el frontend y Chrome/Edge con depuración remota, luego ejecutar:

```powershell
npx lighthouse@12.8.2 http://localhost:4200/sesiones/3 `
  --only-categories=accessibility `
  --disable-storage-reset `
  --output=json `
  --port=9222
```

En las rutas protegidas, iniciar sesión con el rol correspondiente antes de la auditoría. `--disable-storage-reset` conserva la sesión durante la navegación.
