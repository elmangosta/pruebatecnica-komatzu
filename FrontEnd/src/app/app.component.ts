import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <div class="min-h-dvh flex flex-col">
      <app-navbar />
      <main class="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        <router-outlet />
      </main>
      <footer class="border-t border-gray-200 py-4 text-center text-sm text-gray-500">
        <span>Komatzu &copy; {{ currentYear }}</span>
      </footer>
    </div>
  `,
})
export class AppComponent {
  readonly currentYear = new Date().getFullYear();
}
