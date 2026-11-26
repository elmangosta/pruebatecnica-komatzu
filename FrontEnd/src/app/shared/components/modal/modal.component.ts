import { Component, input, output } from '@angular/core';

let nextModalId = 0;

/**
 * Contenedor de diálogo modal reutilizable.
 * Se muestra mientras está renderizado: el padre controla su apertura con `@if`,
 * lo que además garantiza que el contenido proyectado se cree limpio en cada apertura.
 */
@Component({
  selector: 'app-modal',
  standalone: true,
  host: {
    '(document:keydown.escape)': 'close.emit()',
  },
  template: `
    <div
      class="fixed inset-0 z-50 overflow-y-auto bg-black/40 flex items-center justify-center p-4"
      (click)="close.emit()"
    >
      <div
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
        class="bg-white rounded-xl w-full shadow-xl border border-gray-100 flex flex-col max-h-[90dvh]"
        [class.max-w-lg]="size() === 'md'"
        [class.max-w-2xl]="size() === 'lg'"
        (click)="$event.stopPropagation()"
      >
        <header class="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-gray-100">
          <div class="min-w-0">
            <h2 [id]="titleId" class="text-lg font-bold text-gray-900 truncate">{{ title() }}</h2>
            @if (subtitle()) {
              <p class="text-xs text-gray-500 mt-0.5">{{ subtitle() }}</p>
            }
          </div>
          <button
            type="button"
            (click)="close.emit()"
            class="shrink-0 w-8 h-8 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Cerrar"
          >✕</button>
        </header>
        <div class="px-6 py-5 overflow-y-auto">
          <ng-content />
        </div>
      </div>
    </div>
  `,
})
export class ModalComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly size = input<'md' | 'lg'>('md');

  readonly close = output<void>();

  readonly titleId = `modal-title-${nextModalId++}`;
}
