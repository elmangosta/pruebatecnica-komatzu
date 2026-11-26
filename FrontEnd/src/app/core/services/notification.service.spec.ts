import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  it('debe crearse correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('no debe tener notificaciones al inicio', () => {
    expect(service.notifications()).toHaveLength(0);
    expect(service.hasNotifications()).toBe(false);
  });

  it('debe agregar una notificación de éxito', () => {
    service.success('Todo OK');
    expect(service.notifications()).toHaveLength(1);
    expect(service.notifications()[0].type).toBe('success');
    expect(service.notifications()[0].message).toBe('Todo OK');
    expect(service.hasNotifications()).toBe(true);
  });

  it('debe agregar una notificación de error', () => {
    service.error('Algo salió mal');
    expect(service.notifications()[0].type).toBe('error');
  });

  it('debe descartar una notificación por id', () => {
    service.info('Mensaje informativo');
    const id = service.notifications()[0].id;
    service.dismiss(id);
    expect(service.notifications()).toHaveLength(0);
  });

  it('debe descartar todas las notificaciones', () => {
    service.success('Uno');
    service.warning('Dos');
    service.dismissAll();
    expect(service.notifications()).toHaveLength(0);
  });
});
