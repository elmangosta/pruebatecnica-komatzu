import { Component, inject, computed } from '@angular/core';
import { NotificationService, Notification } from '../../../core/services/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  template: `
    @if (notificationService.hasNotifications()) {
      <div class="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-80" role="log" aria-live="polite">
        @for (notif of notificationService.notifications(); track notif.id) {
          <div
            class="flex items-start gap-3 p-3 rounded-lg shadow-md border text-sm"
            [class]="typeClass(notif)"
          >
            <span class="text-base leading-none mt-0.5">{{ typeIcon(notif) }}</span>
            <p class="flex-1 leading-snug">{{ notif.message }}</p>
            <button
              (click)="notificationService.dismiss(notif.id)"
              class="text-current opacity-60 hover:opacity-100 transition-opacity text-xs leading-none mt-0.5"
              aria-label="Cerrar"
            >✕</button>
          </div>
        }
      </div>
    }
  `,
})
export class NotificationComponent {
  readonly notificationService = inject(NotificationService);

  typeClass(notif: Notification): string {
    const map: Record<string, string> = {
      success: 'bg-green-50 border-green-200 text-green-800',
      error: 'bg-red-50 border-red-200 text-red-800',
      warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      info: 'bg-blue-50 border-blue-200 text-blue-800',
    };
    return map[notif.type] ?? map['info'];
  }

  typeIcon(notif: Notification): string {
    const map: Record<string, string> = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ',
    };
    return map[notif.type] ?? 'ℹ';
  }
}
