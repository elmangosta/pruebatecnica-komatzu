import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AuditEvent } from '../../models/audit.model';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';

const ACTION_LABELS: Record<string, string> = {
  USER_CREATED: 'Usuario creado',
  USER_UPDATED: 'Usuario actualizado',
  USER_DELETED: 'Usuario eliminado',
  USER_REACTIVATED: 'Usuario reactivado',
};

const ACTION_CLASSES: Record<string, string> = {
  USER_CREATED: 'bg-blue-100 text-blue-800',
  USER_UPDATED: 'bg-amber-100 text-amber-800',
  USER_DELETED: 'bg-rose-100 text-rose-800',
  USER_REACTIVATED: 'bg-emerald-100 text-emerald-800',
};

/** Historial de auditoría de un único usuario (fecha, hora y acción). */
@Component({
  selector: 'app-user-audit',
  standalone: true,
  imports: [DatePipe, LoadingComponent],
  template: `
    @if (isLoading()) {
      <div class="py-6" role="status">
        <app-loading variant="dots" />
        <p class="text-center text-xs text-gray-400 mt-2">Cargando historial...</p>
      </div>
    } @else if (events().length === 0) {
      <p class="text-center text-sm text-gray-400 py-8">Este usuario no tiene eventos de auditoría registrados.</p>
    } @else {
      <div class="overflow-x-auto max-h-96 overflow-y-auto border border-gray-100 rounded-lg">
        <table class="w-full text-left border-collapse text-sm">
          <thead class="sticky top-0 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
            <tr>
              <th scope="col" class="py-2.5 px-3">Fecha</th>
              <th scope="col" class="py-2.5 px-3">Hora</th>
              <th scope="col" class="py-2.5 px-3">Acción registrada</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @for (item of events(); track $index) {
              <tr class="hover:bg-gray-50/50 transition-colors">
                <td class="py-2 px-3 whitespace-nowrap text-gray-700 font-mono text-xs">{{ item.date | date: 'dd-MM-yyyy' }}</td>
                <td class="py-2 px-3 whitespace-nowrap text-gray-700 font-mono text-xs">{{ item.date | date: 'HH:mm:ss' }}</td>
                <td class="py-2 px-3 whitespace-nowrap">
                  <span class="inline-flex px-2 py-0.5 rounded font-semibold text-xs" [class]="actionClass(item.action)">
                    {{ actionLabel(item.action) }}
                  </span>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class UserAuditComponent {
  readonly events = input<AuditEvent[]>([]);
  readonly isLoading = input<boolean>(false);

  actionLabel(action: string): string {
    return ACTION_LABELS[action] ?? action;
  }

  actionClass(action: string): string {
    return ACTION_CLASSES[action] ?? 'bg-gray-100 text-gray-800';
  }
}
