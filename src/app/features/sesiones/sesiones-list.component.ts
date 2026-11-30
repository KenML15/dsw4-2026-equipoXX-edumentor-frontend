import { DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { RecursoEstudio, Sesion } from '../../core/models/sesion.models';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { SesionService } from '../../core/services/sesion.service';

@Component({
  selector: 'app-sesiones-list',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DatePipe, TranslatePipe],
  templateUrl: './sesiones-list.component.html',
  styleUrl: './sesiones.css'
})
export class SesionesListComponent implements OnInit {
  private readonly sesionService = inject(SesionService);
  private readonly auth = inject(AuthService);
  private readonly i18n = inject(I18nService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly platformId = inject(PLATFORM_ID);

  readonly sesiones = signal<Sesion[]>([]);
  readonly isLoading = signal(false);
  readonly busyId = signal<number | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly selected = signal<Sesion | null>(null);
  readonly recursos = signal<RecursoEstudio[]>([]);

  readonly isStudent = computed(() => this.auth.hasRole(['ESTUDIANTE']));
  readonly isTutor = computed(() => this.auth.hasRole(['TUTOR']));
  readonly isCoordinator = computed(() => this.auth.hasRole(['COORDINADOR']));

  readonly recursoForm = this.fb.group({
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    url: ['', [Validators.required, Validators.maxLength(500), Validators.pattern(/^https?:\/\/.+/i)]],
    descripcion: ['', [Validators.maxLength(500)]]
  });

  readonly evalForm = this.fb.group({
    calificacion: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comentario: ['', [Validators.maxLength(500)]]
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.load();
    }
  }

  load(): void {
    this.isLoading.set(true);
    this.sesionService.listarMias().subscribe({
      next: data => {
        this.sesiones.set(data);
        this.isLoading.set(false);
      },
      error: err => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.detail || this.i18n.translate('COMMON.ERROR_GENERIC'));
      }
    });
  }

  // ---------- Reglas de visibilidad de acciones (el backend sigue siendo la autoridad) ----------
  canAccept(s: Sesion): boolean { return this.isTutor() && s.estado === 'REQUESTED'; }
  canReject(s: Sesion): boolean { return this.isTutor() && s.estado === 'REQUESTED'; }

  canStart(s: Sesion): boolean {
    return this.isTutor() && s.estado === 'CONFIRMED' && !!s.iniciableDesde
      && Date.now() >= new Date(s.iniciableDesde).getTime();
  }

  canFinish(s: Sesion): boolean {
    return this.isTutor() && s.estado === 'IN_SESSION' && !!s.finalizableDesde
      && Date.now() >= new Date(s.finalizableDesde).getTime();
  }

  canCancel(s: Sesion): boolean {
    if (s.estado === 'REQUESTED') return this.isStudent();
    if (s.estado === 'CONFIRMED') {
      return !s.cancelableHasta || Date.now() <= new Date(s.cancelableHasta).getTime();
    }
    return false;
  }

  canEvaluate(s: Sesion): boolean { return this.isStudent() && s.estado === 'COMPLETED'; }

  // ---------- Transiciones de estado ----------
  onAccept(s: Sesion): void { this.execute(s.id, this.sesionService.aceptar(s.id), 'SESIONES.ACCEPT_OK'); }
  onReject(s: Sesion): void { this.execute(s.id, this.sesionService.rechazar(s.id), 'SESIONES.REJECT_OK'); }
  onStart(s: Sesion): void { this.execute(s.id, this.sesionService.iniciar(s.id), 'SESIONES.START_OK'); }
  onFinish(s: Sesion): void { this.execute(s.id, this.sesionService.finalizar(s.id), 'SESIONES.FINISH_OK'); }

  onCancel(s: Sesion): void {
    if (!confirm(this.i18n.translate('SESIONES.CONFIRM_CANCEL', { materia: s.materiaNombre }))) return;
    this.execute(s.id, this.sesionService.cancelar(s.id), 'SESIONES.CANCEL_OK');
  }

  private execute(id: number, request$: Observable<Sesion>, okKey: string): void {
    this.busyId.set(id);
    this.errorMessage.set(null);
    this.successMessage.set(null);
    request$.subscribe({
      next: () => {
        this.busyId.set(null);
        this.successMessage.set(this.i18n.translate(okKey));
        this.load();
      },
      error: err => {
        this.busyId.set(null);
        this.errorMessage.set(err.error?.detail || this.i18n.translate('COMMON.ERROR_GENERIC'));
      }
    });
  }

  // ---------- Panel de detalle: recursos y evaluación ----------
  openDetail(s: Sesion): void {
    this.selected.set(s);
    this.recursos.set([]);
    this.recursoForm.reset();
    this.evalForm.reset({ calificacion: 5, comentario: '' });
    this.loadRecursos(s.id);
  }

  closeDetail(): void {
    this.selected.set(null);
  }

  private loadRecursos(id: number): void {
    this.sesionService.listarRecursos(id).subscribe({
      next: data => this.recursos.set(data),
      error: err => this.errorMessage.set(err.error?.detail || this.i18n.translate('COMMON.ERROR_GENERIC'))
    });
  }

  onAddRecurso(): void {
    const s = this.selected();
    if (!s) return;
    if (this.recursoForm.invalid) {
      this.recursoForm.markAllAsTouched();
      return;
    }
    const raw = this.recursoForm.getRawValue();
    this.sesionService.agregarRecurso(s.id, {
      titulo: raw.titulo.trim(),
      url: raw.url.trim(),
      descripcion: raw.descripcion.trim() ? raw.descripcion.trim() : null
    }).subscribe({
      next: () => {
        this.recursoForm.reset();
        this.successMessage.set(this.i18n.translate('SESIONES.RES_ADDED_OK'));
        this.loadRecursos(s.id);
      },
      error: err => this.errorMessage.set(err.error?.detail || this.i18n.translate('COMMON.ERROR_GENERIC'))
    });
  }

  onEvaluate(): void {
    const s = this.selected();
    if (!s) return;
    if (this.evalForm.invalid) {
      this.evalForm.markAllAsTouched();
      return;
    }
    const raw = this.evalForm.getRawValue();
    this.sesionService.evaluar(s.id, {
      calificacion: Number(raw.calificacion),
      comentario: raw.comentario.trim() ? raw.comentario.trim() : null
    }).subscribe({
      next: () => {
        this.successMessage.set(this.i18n.translate('SESIONES.EVAL_OK'));
        this.selected.set(null);
        this.load();
      },
      error: err => this.errorMessage.set(err.error?.detail || this.i18n.translate('COMMON.ERROR_GENERIC'))
    });
  }

  isInvalid(form: 'recurso' | 'eval', name: string): boolean {
    const group: AbstractControl = form === 'recurso' ? this.recursoForm : this.evalForm;
    const c = group.get(name);
    return !!c && c.invalid && c.touched;
  }
}