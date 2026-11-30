# Diagrama de clases UML — Frontend EduMentor Hub

Este diagrama describe la aplicación Angular: sus componentes de presentación, servicios de acceso a la API, controles transversales y contratos TypeScript. Las interfaces son modelos de intercambio; la persistencia y las reglas de negocio pertenecen al backend. Se muestran los campos y operaciones principales; los valores anulables se simplifican para facilitar la lectura.

La vista de capas y dependencias está en [architecture-diagram.md](../.github/modernize/assessment/engines/facts/architecture-diagram.md).

```mermaid
classDiagram
direction LR

namespace Presentacion {
  class App {
    <<component>>
  }
  class NavbarComponent {
    <<component>>
  }
  class LoginComponent {
    <<component>>
  }
  class RegisterComponent {
    <<component>>
  }
  class MateriasCatalogComponent {
    <<component>>
  }
  class DisponibilidadMatrixComponent {
    <<component>>
  }
  class ReservarSesionComponent {
    <<component>>
  }
  class MisSesionesComponent {
    <<component>>
  }
  class SesionDetalleComponent {
    <<component>>
  }
}

namespace Servicios {
  class AuthService {
    +login(LoginRequest) Observable~AuthResponse~
    +register(RegisterRequest) Observable~AuthResponse~
    +getMe() Observable~Usuario~
    +logout() void
  }
  class SesionService {
    +solicitar(SesionRequest) Observable~Sesion~
    +listarMias() Observable~List~Sesion~~
    +obtenerPorId(number) Observable~Sesion~
    +listarTutores() Observable~List~TutorResumen~~
    +ejecutarAccion(number, AccionSesion) Observable~Sesion~
  }
  class MateriaService {
    +listar(boolean) Observable~List~Materia~~
    +obtenerPorId(number) Observable~Materia~
    +crear(MateriaRequest) Observable~Materia~
    +actualizar(number, MateriaRequest) Observable~Materia~
    +eliminar(number) Observable~void~
  }
  class DisponibilidadService {
    +listarMias() Observable~List~Disponibilidad~~
    +listarPorTutor(number, boolean) Observable~List~Disponibilidad~~
    +crear(DisponibilidadRequest) Observable~Disponibilidad~
    +activar(number) Observable~Disponibilidad~
    +desactivar(number) Observable~Disponibilidad~
    +eliminar(number) Observable~void~
  }
  class RecursoEstudioService {
    +listarPorSesion(number) Observable~List~RecursoEstudio~~
    +agregar(number, RecursoEstudioRequest) Observable~RecursoEstudio~
  }
  class EvaluacionService {
    +evaluar(number, EvaluacionRequest) Observable~EvaluacionResponse~
  }
  class TutorPerfilService {
    +obtenerPerfil(number) Observable~TutorResumen~
  }
  class I18nService {
    +currentLang Lang
    +setLanguage(Lang) void
    +toggleLanguage() void
    +translate(string) string
  }
}

namespace ControlesTransversales {
  class AuthGuard {
    <<CanActivateFn>>
  }
  class RoleGuard {
    <<CanActivateFn>>
  }
  class AuthInterceptor {
    <<HttpInterceptorFn>>
  }
  class TranslatePipe {
    <<pipe>>
  }
  class Routes {
    <<configuration>>
  }
}

namespace ContratosTypeScript {
  class Usuario {
    <<interface>>
    +number id
    +string email
    +string nombre
    +Rol rol
  }
  class AuthResponse {
    <<interface>>
    +string token
    +Usuario usuario
  }
  class LoginRequest {
    <<interface>>
    +string email
    +string password
  }
  class RegisterRequest {
    <<interface>>
    +string carne
    +string email
    +string password
    +string nombre
    +string apellido
    +Rol rol
  }
  class Sesion {
    <<interface>>
    +number id
    +number tutorId
    +number estudianteId
    +EstadoSesion estado
    +string fechaHora
  }
  class SesionRequest {
    <<interface>>
    +number tutorId
    +number materiaId
    +string fechaHora
    +ModalidadSesion modalidad
  }
  class TutorResumen {
    <<interface>>
    +number id
    +string nombreCompleto
    +number promedioCalificacion
  }
  class Materia {
    <<interface>>
    +number id
    +string codigo
    +string nombre
  }
  class Disponibilidad {
    <<interface>>
    +number id
    +number tutorId
    +DiaSemana diaSemana
    +string horaInicio
    +string horaFin
  }
  class DisponibilidadRequest {
    <<interface>>
    +number tutorId
    +DiaSemana diaSemana
    +string horaInicio
    +string horaFin
  }
  class MateriaRequest {
    <<interface>>
    +string codigo
    +string nombre
    +number creditos
    +boolean activa
  }
  class RecursoEstudio {
    <<interface>>
    +number id
    +string titulo
    +string url
  }
  class RecursoEstudioRequest {
    <<interface>>
    +string titulo
    +string url
    +string descripcion
  }
  class EvaluacionRequest {
    <<interface>>
    +number calificacion
    +string comentario
  }
  class EvaluacionResponse {
    <<interface>>
    +number id
    +number sesionId
    +number calificacion
  }
  class Rol {
    <<enumeration>>
    ESTUDIANTE
    TUTOR
    COORDINADOR
  }
  class EstadoSesion {
    <<enumeration>>
    REQUESTED
    CONFIRMED
    REJECTED
    CANCELLED
    IN_SESSION
    COMPLETED
    REVIEWED
  }
  class ModalidadSesion {
    <<enumeration>>
    VIRTUAL
    PRESENCIAL
  }
  class DiaSemana {
    <<enumeration>>
    MONDAY
    TUESDAY
    WEDNESDAY
    THURSDAY
    FRIDAY
    SATURDAY
    SUNDAY
  }
  class AccionSesion {
    <<enumeration>>
    aceptar
    rechazar
    cancelar
    iniciar
    finalizar
  }
  class Lang {
    <<enumeration>>
    es
    en
  }
}

class HttpClient {
  <<Angular>>
}
class Router {
  <<Angular>>
}
class RouterOutlet {
  <<Angular>>
}
class BackendApi {
  <<REST API>>
}

App *-- NavbarComponent : incluye
App *-- RouterOutlet : contiene
Routes --> LoginComponent : carga
Routes --> RegisterComponent : carga
Routes --> MateriasCatalogComponent : protege con AuthGuard
Routes --> DisponibilidadMatrixComponent : protege con RoleGuard
Routes --> ReservarSesionComponent : protege con RoleGuard
Routes --> MisSesionesComponent : protege con AuthGuard
Routes --> SesionDetalleComponent : protege con AuthGuard

LoginComponent --> AuthService : inicia sesion
RegisterComponent --> AuthService : registra usuario
MateriasCatalogComponent --> MateriaService : consulta catalogo
MateriasCatalogComponent --> AuthService : verifica rol
DisponibilidadMatrixComponent --> DisponibilidadService : gestiona horarios
DisponibilidadMatrixComponent --> AuthService : verifica rol
ReservarSesionComponent --> SesionService : solicita sesion
ReservarSesionComponent --> MateriaService : consulta materias
ReservarSesionComponent --> DisponibilidadService : consulta horarios
MisSesionesComponent --> SesionService : lista y actualiza
MisSesionesComponent --> AuthService : consulta usuario
SesionDetalleComponent --> SesionService : consulta sesion
SesionDetalleComponent --> RecursoEstudioService : gestiona recursos
SesionDetalleComponent --> EvaluacionService : envia evaluacion
SesionDetalleComponent --> TutorPerfilService : consulta perfil
SesionDetalleComponent --> AuthService : verifica participante
NavbarComponent --> AuthService : sesion y rol
NavbarComponent --> I18nService : idioma

LoginComponent ..> TranslatePipe
RegisterComponent ..> TranslatePipe
MateriasCatalogComponent ..> TranslatePipe
DisponibilidadMatrixComponent ..> TranslatePipe
ReservarSesionComponent ..> TranslatePipe
MisSesionesComponent ..> TranslatePipe
SesionDetalleComponent ..> TranslatePipe
NavbarComponent ..> TranslatePipe
TranslatePipe ..> I18nService
AuthGuard ..> AuthService
RoleGuard ..> AuthService
AuthInterceptor ..> AuthService
AuthService ..> HttpClient
AuthService ..> Router
SesionService ..> HttpClient
MateriaService ..> HttpClient
DisponibilidadService ..> HttpClient
RecursoEstudioService ..> HttpClient
EvaluacionService ..> HttpClient
TutorPerfilService ..> HttpClient
HttpClient --> AuthInterceptor : ejecuta interceptor
AuthInterceptor --> BackendApi : envia solicitudes REST

AuthResponse --> Usuario : contiene
AuthService ..> LoginRequest
AuthService ..> RegisterRequest
AuthService ..> AuthResponse
Usuario ..> Rol
Sesion ..> EstadoSesion
Sesion ..> ModalidadSesion
SesionRequest ..> ModalidadSesion
Disponibilidad ..> DiaSemana
DisponibilidadRequest ..> DiaSemana
SesionService ..> Sesion
SesionService ..> SesionRequest
SesionService ..> TutorResumen
SesionService ..> AccionSesion
MateriaService ..> Materia
MateriaService ..> MateriaRequest
DisponibilidadService ..> Disponibilidad
DisponibilidadService ..> DisponibilidadRequest
RecursoEstudioService ..> RecursoEstudio
RecursoEstudioService ..> RecursoEstudioRequest
EvaluacionService ..> EvaluacionRequest
EvaluacionService ..> EvaluacionResponse
TutorPerfilService ..> TutorResumen
I18nService ..> Lang
```

Los guards y el interceptor son funciones de Angular representadas con estereotipos UML; no son clases instanciadas. `HttpClient` comunica los servicios con la API REST del backend, mientras que `AuthService` administra la sesión JWT y `I18nService` las traducciones ES/EN.
