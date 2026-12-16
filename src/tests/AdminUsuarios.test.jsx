// src/tests/AdminUsuarios.test.jsx
// Panel de usuarios conectado a la API: listado con token, validaciones, CRUD y errores del backend.
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AdminUsuarios } from '../pages/admin/AdminUsuarios.jsx';
import { iniciarSesionDePrueba, montarApi, respuesta } from '../tests/helpers.js';

const USUARIOS = [
  { id: 1, nombre: 'Admin Vulkania', rut: '111111111', email: 'admin@vulkania.cl', rol: 'ADMIN', estado: 'ACTIVO' },
  { id: 2, nombre: 'Cliente Uno', rut: '123456785', email: 'cliente@vulkania.cl', rol: 'CLIENTE', estado: 'ACTIVO' }
];

const llamadas = (espia, metodo) => espia.mock.calls.filter(([, op]) => (op?.method || 'GET') === metodo);

describe('AdminUsuarios (API real simulada con fetch)', () => {
  beforeEach(() => {
    localStorage.clear();
    iniciarSesionDePrueba();
  });
  afterEach(() => vi.restoreAllMocks());

  it('lista los usuarios del backend y envía el token JWT', async () => {
    const api = montarApi({ 'GET /usuarios': () => respuesta(200, USUARIOS) });
    render(<AdminUsuarios />);

    expect(await screen.findByText('Cliente Uno')).toBeInTheDocument();
    expect(api.mock.calls[0][1].headers.Authorization).toMatch(/^Bearer /);
  });

  it('rechaza un RUT inválido sin llamar al backend', async () => {
    const usuario = userEvent.setup();
    const api = montarApi({ 'GET /usuarios': () => respuesta(200, USUARIOS) });
    render(<AdminUsuarios />);
    await screen.findByText('Cliente Uno');

    await usuario.click(screen.getByRole('button', { name: /nuevo usuario/i }));
    await usuario.type(screen.getByLabelText('Nombre completo'), 'Ana Pérez');
    await usuario.type(screen.getByLabelText(/RUT/), '123456786');
    await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.cl');
    await usuario.type(screen.getByLabelText('Contraseña'), 'abc123');
    await usuario.click(screen.getByRole('button', { name: 'Crear usuario' }));

    expect(await screen.findByText('El RUT ingresado no es válido.')).toBeInTheDocument();
    expect(llamadas(api, 'POST')).toHaveLength(0);
  });

  it('crea un usuario válido con POST y vuelve a cargar la lista', async () => {
    const usuario = userEvent.setup();
    const api = montarApi({
      'GET /usuarios': () => respuesta(200, USUARIOS),
      'POST /usuarios': () => respuesta(201, { id: 3 })
    });
    render(<AdminUsuarios />);
    await screen.findByText('Cliente Uno');

    await usuario.click(screen.getByRole('button', { name: /nuevo usuario/i }));
    await usuario.type(screen.getByLabelText('Nombre completo'), 'Ana Pérez');
    await usuario.type(screen.getByLabelText(/RUT/), '198765430');
    await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.cl');
    await usuario.type(screen.getByLabelText('Contraseña'), 'abc123');
    await usuario.click(screen.getByRole('button', { name: 'Crear usuario' }));

    expect(await screen.findByText('Usuario creado correctamente.')).toBeInTheDocument();
    const [post] = llamadas(api, 'POST');
    expect(JSON.parse(post[1].body)).toMatchObject({ rut: '198765430', rol: 'CLIENTE', estado: 'ACTIVO' });
    expect(llamadas(api, 'GET').length).toBeGreaterThanOrEqual(2);
  });

  it('muestra el mensaje del backend al intentar eliminar al único admin (409)', async () => {
    const usuario = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    montarApi({
      'GET /usuarios': () => respuesta(200, USUARIOS),
      'DELETE /usuarios/1': () => respuesta(409, { mensaje: 'No puedes eliminar al único administrador activo.' })
    });
    render(<AdminUsuarios />);
    await screen.findByText('Cliente Uno');

    await usuario.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);

    expect(await screen.findByText('No puedes eliminar al único administrador activo.')).toBeInTheDocument();
  });

  it('desactiva un usuario con PATCH', async () => {
    const usuario = userEvent.setup();
    const api = montarApi({
      'GET /usuarios': () => respuesta(200, USUARIOS),
      'PATCH /usuarios/2/estado': () => respuesta(200, {})
    });
    render(<AdminUsuarios />);
    const fila = (await screen.findByText('Cliente Uno')).closest('tr');

    await usuario.click(within(fila).getByRole('button', { name: 'Desactivar' }));

    expect(await screen.findByText('Usuario desactivado.')).toBeInTheDocument();
    expect(JSON.parse(llamadas(api, 'PATCH')[0][1].body)).toEqual({ estado: 'INACTIVO' });
  });

  it('un 403 informa falta de permisos y no muestra usuarios', async () => {
    montarApi({ 'GET /usuarios': () => respuesta(403, {}) });
    render(<AdminUsuarios />);

    expect(await screen.findByText('No tienes permisos para realizar esta acción.')).toBeInTheDocument();
    expect(screen.queryByText('Cliente Uno')).not.toBeInTheDocument();
  });
});
