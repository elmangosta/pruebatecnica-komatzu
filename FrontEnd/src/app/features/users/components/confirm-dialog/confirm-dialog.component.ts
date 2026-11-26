import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (isOpen()) {
      <div
        class="fixed inset-0 z-50 overflow-y-auto bg-black/40 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="'dialog-title'"
      >
        <div class="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-gray-100 transform transition-all">
          <div class="flex items-center gap-3 text-rose-600 mb-3">
            <div class="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center font-bold text-lg">
              ⚠
            </div>
            <h3 id="dialog-title" class="text-base font-bold text-gray-900">
              {{ title() }}
            </h3>
          </div>

          <p class="text-sm text-gray-600 mb-6 leading-relaxed">
            {{ message() }}
          </p>

          <div class="flex items-center justify-end gap-3">
            <button
              type="button"
              (click)="cancel.emit()"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              (click)="confirm.emit()"
              class="px-4 py-2 text-sm font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition-colors shadow-sm"
            >
              Confirmar Eliminación
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  readonly isOpen = input<boolean>(false);
  readonly title = input<string>('Confirmar eliminación');
  readonly message = input<string>('¿Estás seguro de que deseas eliminar este registro?');

  readonly confirm = output<void>();
  readonly cancel = output<void>();
}
