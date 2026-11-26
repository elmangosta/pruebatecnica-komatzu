import { Component, signal, computed, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';
import { NotificationComponent } from '../../shared/components/notification/notification.component';
import { LoadingComponent } from '../../shared/components/loading/loading.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [NotificationComponent, LoadingComponent],
  template: `
    <section class="space-y-8">
      <!-- Hero -->
      <div class="rounded-xl bg-white border border-gray-200 p-8 shadow-sm">
        <h1 class="text-3xl font-bold text-gray-900">Bienvenido a Komatzu</h1>
        <p class="mt-2 text-gray-500 max-w-xl">
          Proyecto base Angular 22 — Standalone Components, Signals, Tailwind CSS 4 y Vitest.
        </p>

        <!-- Signals demo -->
        <div class="mt-6 flex items-center gap-4">
          <button
            (click)="decrement()"
            class="w-9 h-9 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors font-medium"
            aria-label="Decrementar"
          >−</button>
          <span class="text-2xl font-semibold text-blue-600 w-12 text-center">{{ count() }}</span>
          <button
            (click)="increment()"
            class="w-9 h-9 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors font-medium"
            aria-label="Incrementar"
          >+</button>
          <span class="text-sm text-gray-400">{{ countLabel() }}</span>
        </div>
      </div>

      <!-- Feature cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (card of featureCards; track card.title) {
          <div class="rounded-xl bg-white border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <span class="text-2xl">{{ card.icon }}</span>
            <h2 class="mt-2 font-semibold text-gray-800">{{ card.title }}</h2>
            <p class="mt-1 text-sm text-gray-500">{{ card.description }}</p>
          </div>
        }
      </div>

      <!-- Loading variants demo -->
      <div class="rounded-xl bg-white border border-gray-200 p-6 shadow-sm">
        <h2 class="font-semibold text-gray-800 mb-4">Componentes de carga</h2>
        <div class="flex flex-wrap gap-8 items-center justify-around">
          <div class="text-center">
            <app-loading variant="spinner" />
            <p class="text-xs text-gray-400 mt-1">Spinner</p>
          </div>
          <div class="text-center">
            <app-loading variant="dots" />
            <p class="text-xs text-gray-400 mt-1">Dots</p>
          </div>
          <div class="flex-1 min-w-48">
            <app-loading variant="skeleton" />
            <p class="text-xs text-gray-400 mt-1">Skeleton</p>
          </div>
        </div>
      </div>

      <!-- Notifications demo -->
      <div class="rounded-xl bg-white border border-gray-200 p-6 shadow-sm">
        <h2 class="font-semibold text-gray-800 mb-4">Notificaciones</h2>
        <div class="flex flex-wrap gap-2">
          @for (type of notificationTypes; track type.label) {
            <button
              (click)="showNotification(type.type, type.message)"
              class="px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors"
              [class]="type.className"
            >
              {{ type.label }}
            </button>
          }
        </div>
      </div>
    </section>

    <app-notification />
  `,
})
export class HomeComponent {
  private readonly notification = inject(NotificationService);

  readonly count = signal(0);
  readonly countLabel = computed(() => {
    const c = this.count();
    if (c === 0) return 'neutro';
    return c > 0 ? `positivo` : 'negativo';
  });

  increment(): void {
    this.count.update((c) => c + 1);
  }

  decrement(): void {
    this.count.update((c) => c - 1);
  }

  readonly featureCards = [
    { icon: '⚡', title: 'Signals', description: 'Reactividad granular con signal(), computed() e inject().' },
    { icon: '🛡️', title: 'Interceptores', description: 'Manejo centralizado de errores HTTP funcionales.' },
    { icon: '🎨', title: 'Tailwind CSS 4', description: 'Diseño light, limpio y responsive sin clases verbose.' },
    { icon: '🧪', title: 'Vitest', description: 'Suite de testing rápida compatible con ESM y TypeScript.' },
    { icon: '🏗️', title: 'Standalone', description: 'Componentes autónomos sin NgModules.' },
    { icon: '🔄', title: 'Control Flow', description: '@if, @for y @switch integrados en templates.' },
  ];

  readonly notificationTypes = [
    { type: 'success' as const, label: '✓ Éxito', message: 'Operación completada exitosamente.', className: 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100' },
    { type: 'error' as const, label: '✕ Error', message: 'Ha ocurrido un error.', className: 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100' },
    { type: 'warning' as const, label: '⚠ Alerta', message: 'Ten precaución con esta acción.', className: 'bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100' },
    { type: 'info' as const, label: 'ℹ Info', message: 'Información relevante para el usuario.', className: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100' },
  ];

  showNotification(type: 'success' | 'error' | 'warning' | 'info', message: string): void {
    this.notification[type](message);
  }
}
