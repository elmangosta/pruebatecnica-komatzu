import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserFiltersComponent } from './user-filters.component';
import { UserFilter } from '../../models/user.model';

describe('UserFiltersComponent', () => {
  let component: UserFiltersComponent;
  let fixture: ComponentFixture<UserFiltersComponent>;
  let emitted: UserFilter[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [UserFiltersComponent] }).compileComponents();
    fixture = TestBed.createComponent(UserFiltersComponent);
    component = fixture.componentInstance;
    emitted = [];
    component.search.subscribe((f) => emitted.push(f));
    fixture.detectChanges();
  });

  it('debe emitir un filtro vacío cuando no hay criterios', () => {
    component.onSearch();
    expect(emitted).toEqual([{}]);
  });

  it('debe emitir solo los criterios informados, recortados y tipados', () => {
    component.form.setValue({ name: '  ana ', email: '', role: 'ADMIN', status: 'inactive' });
    component.onSearch();
    expect(emitted).toEqual([{ name: 'ana', role: 'ADMIN', active: false }]);
  });

  it('debe limpiar el formulario y emitir un filtro vacío', () => {
    component.form.setValue({ name: 'ana', email: 'x@y.com', role: 'USER', status: 'active' });
    component.onClear();
    expect(component.form.getRawValue()).toEqual({ name: '', email: '', role: '', status: '' });
    expect(emitted).toEqual([{}]);
  });
});
