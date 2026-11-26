import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserAuditComponent } from './user-audit.component';

describe('UserAuditComponent', () => {
  let fixture: ComponentFixture<UserAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [UserAuditComponent] }).compileComponents();
    fixture = TestBed.createComponent(UserAuditComponent);
  });

  it('debe mostrar un mensaje cuando no hay eventos', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('no tiene eventos');
  });

  it('debe listar fecha, hora y acción traducida', () => {
    fixture.componentRef.setInput('events', [
      { date: '2026-11-26T13:05:09Z', action: 'USER_DELETED', userId: 1 },
    ]);
    fixture.detectChanges();

    const cells = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tbody td')).map((td) => td.textContent?.trim());
    expect(cells).toHaveLength(3);
    expect(cells[0]).toMatch(/^\d{2}-\d{2}-\d{4}$/);
    expect(cells[1]).toMatch(/^\d{2}:05:09$/);
    expect(cells[2]).toBe('Usuario eliminado');
  });

  it('debe mostrar la reactivación como "Usuario reactivado"', () => {
    fixture.componentRef.setInput('events', [
      { date: '2026-11-26T14:00:00Z', action: 'USER_REACTIVATED', userId: 1 },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('tbody td:last-child')?.textContent?.trim()).toBe('Usuario reactivado');
  });
});
