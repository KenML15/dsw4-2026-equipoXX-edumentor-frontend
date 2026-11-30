# Architecture Diagram

EduMentor Hub uses an Angular frontend that renders standalone route components and communicates with a Spring Boot REST API. The browser handles interactive state, while Express and Angular SSR provide server rendering and hydration.

## Application Architecture

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
~~~mermaid
flowchart TD
    subgraph ClientLayer["Client"]
        Browser["Web browser"]
        BrowserStore[("Browser storage")]
    end
    subgraph AngularLayer["Angular frontend"]
        AppShell["App shell"]
        AngularRouter["Router and route guards"]
        FeatureViews["Standalone feature views"]
        CoreServices["Core API services"]
        CrossCutting["Authentication and i18n"]
        HttpTransport["HttpClient and auth interceptor"]
    end
    subgraph RenderLayer["Server rendering"]
        ExpressSsr["Express and Angular SSR"]
    end
    subgraph BackendLayer["Backend service"]
        BackendApi["Spring Boot REST API"]
    end

    Browser -->|"requests a route"| ExpressSsr
    ExpressSsr -->|"renders the app"| AppShell
    AppShell -->|"hosts navigation"| AngularRouter
    AngularRouter -->|"loads a view"| FeatureViews
    FeatureViews -->|"uses"| CoreServices
    CoreServices -->|"sends requests through"| HttpTransport
    HttpTransport -->|"REST calls with JWT"| BackendApi
    CrossCutting -->|"stores token and language"| BrowserStore
    ExpressSsr -->|"returns rendered HTML"| Browser
~~~

### Technology Stack Summary

| Layer | Technology | Version | Purpose |
|---|---|---:|---|
| UI | Angular standalone components | 22.2 | Route-based user interface |
| Navigation | Angular Router | 22.2 | Lazy routes and role guards |
| API client | Angular HttpClient and RxJS | 22.2 / 7.8 | REST communication |
| Authentication | JWT and localStorage | Backend-issued | Persist user session and send bearer token |
| Localization | TypeScript and JSON dictionaries | ES / EN | Translate shared and feature text |
| SSR | Angular SSR and Express | 22.2 / 5.1 | Server-render and hydrate the application |
| Build and tests | Angular CLI, TypeScript, Vitest | 22.2 / 6.0 / 5.0 | Build and unit-test the frontend |

### Data Storage & External Services

The frontend has no direct database connection. It calls the Spring Boot REST API at `http://localhost:8080/api`; persistent business data belongs to that backend. Browser localStorage holds the JWT, current user, and selected language.

### Key Architectural Decisions

- Standalone components are loaded lazily by Angular Router, with authentication and role guards on protected routes.
- `AuthService` centralizes JWT and user state; a functional HTTP interceptor attaches the bearer token to API calls.
- Angular SSR is enabled with client hydration, and browser-only state is guarded for server rendering.

## Component Relationships

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
~~~mermaid
flowchart LR
    subgraph cPresentation["Presentation"]
        cApp["App shell"]
        cNavbar["Navbar"]
        cAuthViews["Login and registration"]
        cSubjects["Subject catalog"]
        cAvailabilityView["Tutor availability"]
        cBooking["Session booking"]
        cSessionList["My sessions"]
        cSessionDetail["Session detail"]
        cTranslatePipe["TranslatePipe"]
    end
    subgraph cServices["Application services"]
        cAuthService["AuthService"]
        cSessionService["SesionService"]
        cSubjectService["MateriaService"]
        cAvailabilityService["DisponibilidadService"]
        cResourceService["RecursoEstudioService"]
        cEvaluationService["EvaluacionService"]
        cTutorProfileService["TutorPerfilService"]
        cI18nService["I18nService"]
    end
    subgraph cInfrastructure["Infrastructure"]
        cRouter["Angular Router"]
        cGuards["Authentication and role guards"]
        cHttp["HttpClient"]
        cInterceptor["JWT interceptor"]
        cLocalStore[("Browser localStorage")]
        cApi["Spring Boot REST API"]
    end

    cApp -->|"hosts"| cNavbar
    cApp -->|"renders"| cRouter
    cRouter -->|"loads"| cAuthViews
    cRouter -->|"loads"| cSubjects
    cRouter -->|"loads"| cAvailabilityView
    cRouter -->|"loads"| cBooking
    cRouter -->|"loads"| cSessionList
    cRouter -->|"loads"| cSessionDetail
    cRouter -->|"protects routes"| cGuards
    cGuards -->|"checks identity and role"| cAuthService
    cAuthViews -->|"authenticates users"| cAuthService
    cSubjects -->|"loads subjects"| cSubjectService
    cSubjects -->|"checks coordinator role"| cAuthService
    cAvailabilityView -->|"manages schedules"| cAvailabilityService
    cAvailabilityView -->|"checks role"| cAuthService
    cBooking -->|"creates sessions"| cSessionService
    cBooking -->|"loads subjects"| cSubjectService
    cBooking -->|"loads available slots"| cAvailabilityService
    cSessionList -->|"lists and updates"| cSessionService
    cSessionList -->|"reads user role"| cAuthService
    cSessionDetail -->|"loads session"| cSessionService
    cSessionDetail -->|"manages resources"| cResourceService
    cSessionDetail -->|"submits rating"| cEvaluationService
    cSessionDetail -->|"loads tutor profile"| cTutorProfileService
    cSessionDetail -->|"checks participant"| cAuthService
    cNavbar -->|"reads session and role"| cAuthService
    cNavbar -->|"switches language"| cI18nService
    cAuthViews -->|"translates text"| cTranslatePipe
    cSubjects -->|"translates text"| cTranslatePipe
    cAvailabilityView -->|"translates text"| cTranslatePipe
    cBooking -->|"translates text"| cTranslatePipe
    cSessionList -->|"translates text"| cTranslatePipe
    cSessionDetail -->|"translates text"| cTranslatePipe
    cTranslatePipe -->|"reads dictionaries"| cI18nService
    cAuthService -->|"persists auth state"| cLocalStore
    cI18nService -->|"persists language"| cLocalStore
    cAuthService -->|"uses"| cHttp
    cSessionService -->|"uses"| cHttp
    cSubjectService -->|"uses"| cHttp
    cAvailabilityService -->|"uses"| cHttp
    cResourceService -->|"uses"| cHttp
    cEvaluationService -->|"uses"| cHttp
    cTutorProfileService -->|"uses"| cHttp
    cHttp -->|"applies"| cInterceptor
    cInterceptor -->|"adds bearer token"| cApi
    cInterceptor -.->|"reads token"| cAuthService
~~~

### Component Inventory

| Component | Layer | Type | Responsibility |
|---|---|---|---|
| App shell and Router | Presentation | Angular component and router | Hosts navigation and lazy feature routes |
| Login and registration | Presentation | Standalone components | Collect credentials and call authentication |
| Subject catalog | Presentation | Standalone component | Search subjects and expose coordinator actions |
| Tutor availability | Presentation | Standalone component | View and manage tutor schedule blocks |
| Session booking | Presentation | Standalone component | Select subject, tutor, time, and modality |
| My sessions | Presentation | Standalone component | List sessions and expose role-based actions |
| Session detail | Presentation | Standalone component | Show details, resources, tutor rating, and evaluation |
| Navbar | Presentation | Shared component | Navigate, switch language, and log out |
| AuthService | Application | Injectable service | Manage JWT and current user |
| SesionService | Application | Injectable service | Request, list, and update sessions |
| MateriaService | Application | Injectable service | Read and maintain subjects |
| DisponibilidadService | Application | Injectable service | Read and maintain tutor availability |
| RecursoEstudioService | Application | Injectable service | List and add study resources |
| EvaluacionService | Application | Injectable service | Submit a session evaluation |
| TutorPerfilService | Application | Injectable service | Load tutor rating summary |
| I18nService and TranslatePipe | Cross-cutting | Service and pipe | Resolve ES/EN dictionaries |
| AuthGuard and RoleGuard | Cross-cutting | Functional guards | Protect routes by authentication and role |
| AuthInterceptor | Cross-cutting | Functional interceptor | Add the bearer token to API requests |
| HttpClient | Infrastructure | Angular HTTP client | Send typed REST requests |
| Spring Boot REST API | External service | HTTP API | Authenticate and manage persistent domain data |
