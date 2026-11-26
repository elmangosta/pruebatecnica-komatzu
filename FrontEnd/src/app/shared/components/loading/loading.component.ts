import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading',
  standalone: true,
  template: `
    @switch (variant()) {
      @case ('spinner') {
        <div class="flex items-center justify-center p-8">
          <div
            class="rounded-full border-2 border-gray-200 border-t-blue-600 animate-spin"
            [style.width]="size()"
            [style.height]="size()"
            role="status"
            aria-label="Cargando"
          ></div>
        </div>
      }
      @case ('dots') {
        <div class="flex items-center justify-center gap-1.5 p-8" role="status" aria-label="Cargando">
          @for (dot of dots; track dot) {
            <div
              class="w-2 h-2 rounded-full bg-blue-600 animate-bounce"
              [style.animation-delay]="dot + 'ms'"
            ></div>
          }
        </div>
      }
      @default {
        <div class="animate-pulse space-y-3 p-4">
          <div class="h-4 bg-gray-200 rounded w-3/4"></div>
          <div class="h-4 bg-gray-200 rounded w-1/2"></div>
          <div class="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
      }
    }
  `,
})
export class LoadingComponent {
  readonly variant = input<'spinner' | 'dots' | 'skeleton'>('spinner');
  readonly size = input<string>('2rem');

  readonly dots = [0, 150, 300];
}
