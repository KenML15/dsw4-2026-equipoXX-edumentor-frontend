import { isPlatformBrowser } from '@angular/common';
import { Component, DestroyRef, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { RecursoEstudio, RecursoEstudioRequest } from '../../core/models/recurso-estudio.models';
import { Sesion } from '../../core/models/sesion.models';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { RecursoEstudioService } from '../../core/services/recurso-estudio.service';
import { SesionService } from '../../core/services/sesion.service';
import { mensajeDeError } from '../../core/utils/mensaje-error.util';
import { formatearEnZonaApi, instanteDeApi } from '../../core/utils/zona-horaria.util';

@Component({
  selector: 'app-sesion-detalle',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
  templateUrl: './sesion-detalle.component.html',
  styleUrl: './sesion-detalle.component.css'
})
export class SesionDetalleComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly sesionService = inject(SesionService);
  private readonly recursoService = inject(RecursoEstudioService);
  private readonly authService = inject(AuthService);
  private readonly i18n = inject(I18nService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);

  readonly sesion = signal<Sesion | null>(null);
  readonly recursos = signal<RecursoEstudio[]>([]);
  readonly sesionId = signal<number | null>(null);
  readonly isParticipant = computed(() => {
    const sesion = this.sesion();
    const usuarioId = this.authService.currentUser()?.id;
    return sesion !== null && usuarioId !== undefined &&
      (usuarioId === sesion.estudianteId || usuarioId === sesion.tutorId);
  });
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly recursoForm = this.fb.group({
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    url: ['', [Validators.required, Validators.maxLength(500), Validators.pattern(/^https?:\/\/\S+$/i)]],
    descripcion: ['', [Validators.maxLength(500)]]
  });

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      switchMap(id => {
        this.sesion.set(null);
        this.recursos.set([]);
        this.sesionId.set(null);
        this.errorMessage.set(null);

        if (!Number.isSafeInteger(id) || id < 1) {
          this.isLoading.set(false);
          this.errorMessage.set(this.i18n.translate('RECURSOS.ERR_INVALID_SESSION'));
          return of(null);
        }

        this.sesionId.set(id);
        this.isLoading.set(true);
        return forkJoin({
          sesion: this.sesionService.obtenerPorId(id),
          recursos: this.recursoService.listarPorSesion(id)
        }).pipe(
          catchError(error => {
            this.errorMessage.set(mensajeDeError(error, this.i18n));
            return of(null);
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(resultado => {
      this.isLoading.set(false);
      if (resultado) {
        this.sesion.set(resultado.sesion);
        this.recursos.set(resultado.recursos);
      }
    });
  }

  agregarRecurso(): void {
    if (this.recursoForm.invalid) {
      this.recursoForm.markAllAsTouched();
      return;
    }

    const sesionId = this.sesionId();
    if (sesionId === null || !this.isParticipant()) {
      this.errorMessage.set(this.i18n.translate('RECURSOS.NO_ACCESS'));
      return;
    }

    const raw = this.recursoForm.getRawValue();
    const request: RecursoEstudioRequest = {
      titulo: raw.titulo.trim(),
      url: raw.url.trim(),
      descripcion: raw.descripcion.trim() || null
    };

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.recursoService.agregar(sesionId, request).subscribe({
      next: recurso => {
        this.isSubmitting.set(false);
        this.recursos.update(recursos =>
          [...recursos, recurso].sort((a, b) => a.fechaCreacion.localeCompare(b.fechaCreacion))
        );
        this.recursoForm.reset({ titulo: '', url: '', descripcion: '' });
        this.successMessage.set(this.i18n.translate('RECURSOS.CREATED_OK'));
      },
      error: error => {
        this.isSubmitting.set(false);
        this.errorMessage.set(mensajeDeError(error, this.i18n));
      }
    });
  }

  mostrarError(campo: 'titulo' | 'url' | 'descripcion'): boolean {
    const control = this.recursoForm.controls[campo];
    return control.invalid && control.touched;
  }

  errorUrlKey(): string {
    return this.recursoForm.controls.url.hasError('pattern')
      ? 'RECURSOS.ERR_URL_INVALID'
      : 'RECURSOS.ERR_URL_REQUIRED';
  }

  nombreContraparte(sesion: Sesion): string {
    return this.authService.currentUser()?.id === sesion.tutorId
      ? sesion.estudianteNombre
      : sesion.tutorNombre;
  }

  formatearFecha(fechaIso: string): string {
    const instante = instanteDeApi(fechaIso);
    if (Number.isNaN(instante)) {
      return fechaIso;
    }
    const locale = this.i18n.currentLang() === 'es' ? 'es-CR' : 'en-US';
    return formatearEnZonaApi(instante, locale, { dateStyle: 'medium', timeStyle: 'short' });
  }
}
