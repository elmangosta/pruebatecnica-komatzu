import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem {
  label: string;
  route: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <nav class="container mx-auto px-4 max-w-6xl flex items-center justify-between h-14">
        <!-- Logo -->
        <a routerLink="/users" class="flex items-center gap-2 font-semibold text-gray-900 hover:text-blue-600 transition-colors">
          <span class="text-blue-600 text-xl">◆</span>
          <span>Komatzu Users</span>
        </a>

        <!-- Nav links -->
        <ul class="flex items-center gap-1">
          @for (item of navItems; track item.route) {
            <li>
              <a
                [routerLink]="item.route"
                routerLinkActive="text-blue-600 bg-blue-50 font-semibold"
                class="px-3 py-1.5 rounded-md text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-gray-100 transition-colors"
              >
                {{ item.label }}
              </a>
            </li>
          }
        </ul>
      </nav>
    </header>
  `,
})
export class NavbarComponent {
  readonly navItems: NavItem[] = [
    { label: 'Usuarios y Auditoría', route: '/users' },
    { label: 'Acerca de', route: '/home' },
  ];
}
