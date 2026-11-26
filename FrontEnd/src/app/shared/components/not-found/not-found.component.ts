import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <span class="text-8xl font-bold text-gray-200">404</span>
      <h1 class="mt-4 text-2xl font-semibold text-gray-800">Página no encontrada</h1>
      <p class="mt-2 text-gray-500 max-w-sm">
        La ruta que estás buscando no existe o fue movida.
      </p>
      <a
        routerLink="/"
        class="mt-6 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
      >
        Volver al inicio
      </a>
    </div>
  `,
})
export class NotFoundComponent {}
