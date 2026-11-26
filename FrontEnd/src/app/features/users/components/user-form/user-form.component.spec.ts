import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserFormComponent } from './user-form.component';
import { User } from '../../models/user.model';

describe('UserFormComponent', () => {
  let component: UserFormComponent;
  let fixture: ComponentFixture<UserFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
    expect(component.form).toBeDefined();
  });

  it('debe inicializar el formulario con valores por defecto en modo creación', () => {
    expect(component.form.value).toEqual({
      name: '',
      email: '',
      role: 'USER',
      active: true,
    });
    expect(component.form.valid).toBe(false);
  });

  it('debe invalidar si el nombre está vacío o tiene menos de 2 caracteres', () => {
    const nameCtrl = component.form.get('name');
    nameCtrl?.setValue('');
    expect(nameCtrl?.hasError('required')).toBe(true);

    nameCtrl?.setValue('A');
    expect(nameCtrl?.hasError('minlength')).toBe(true);

    nameCtrl?.setValue('Ana');
    expect(nameCtrl?.valid).toBe(true);
  });

  it('debe invalidar si el nombre supera 80 caracteres', () => {
    const nameCtrl = component.form.get('name');
    nameCtrl?.setValue('A'.repeat(81));
    expect(nameCtrl?.hasError('maxlength')).toBe(true);

    nameCtrl?.setValue('A'.repeat(80));
    expect(nameCtrl?.valid).toBe(true);
  });

  it('debe validar el formato de correo electrónico', () => {
    const emailCtrl = component.form.get('email');
    emailCtrl?.setValue('');
    expect(emailCtrl?.hasError('required')).toBe(true);

    emailCtrl?.setValue('correo-invalido');
    expect(emailCtrl?.hasError('email')).toBe(true);

    emailCtrl?.setValue('correo@valido.com');
    expect(emailCtrl?.valid).toBe(true);
  });

  it('no debe emitir save si el formulario es inválido', () => {
    let emitted = false;
    component.save.subscribe(() => {
      emitted = true;
    });

    component.onSubmit();
    expect(emitted).toBe(false);
    expect(component.form.touched).toBe(true);
  });

  it('debe emitir save con UserPayload cuando los datos son válidos', () => {
    let emittedPayload: any = null;
    component.save.subscribe((val) => {
      emittedPayload = val;
    });

    component.form.setValue({
      name: '  Usuario Test  ',
      email: 'test@example.com',
      role: 'ADMIN',
      active: true,
    });

    component.onSubmit();

    expect(emittedPayload).toEqual({
      name: 'Usuario Test',
      email: 'test@example.com',
      role: 'ADMIN',
      active: true,
    });
  });

  it('debe poblar los campos al recibir un input user (modo edición)', () => {
    const userToEdit: User = {
      id: 99,
      name: 'Editor Boss',
      email: 'boss@example.com',
      role: 'ADMIN',
      active: false,
    };

    fixture.componentRef.setInput('user', userToEdit);
    fixture.detectChanges();

    expect(component.form.value).toEqual({
      name: 'Editor Boss',
      email: 'boss@example.com',
      role: 'ADMIN',
      active: false,
    });
    expect(component.isEdit()).toBe(true);
  });

  it('debe limpiar y emitir cancel al llamar a onCancel', () => {
    let cancelCalled = false;
    component.cancel.subscribe(() => {
      cancelCalled = true;
    });

    component.form.patchValue({ name: 'Temporal' });
    component.onCancel();

    expect(cancelCalled).toBe(true);
    expect(component.form.get('name')?.value).toBe('');
  });
});
