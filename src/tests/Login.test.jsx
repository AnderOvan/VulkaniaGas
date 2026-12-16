// src/tests/Login.test.jsx
// Autenticación: login exitoso guarda la sesión y redirige por rol; errores se informan sin simular nada.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { Login } from '../pages/Login.jsx';
import { CLAVE_SESION } from '../services/api.js';
import { montarApi, respuesta, tokenDePrueba } from '../tests/helpers.js';

const renderizar = () =>
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<div>Panel admin listo</div>} />
          <Route path="/" element={<div>Inicio listo</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );

const completar = async (usuario, container, correo = 'admin@vulkania.cl', clave = 'admin123') => {
  await usuario.type(screen.getByPlaceholderText('correo@ejemplo.cl'), correo);
  await usuario.type(container.querySelector('input[type="password"]'), clave);
  await usuario.click(screen.getByRole('button', { name: 'Ingresar' }));
};

describe('Login', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('un ADMIN inicia sesión, se guarda el token y entra al panel', async () => {
    const usuario = userEvent.setup();
    montarApi({
      'POST /usuarios/login': () =>
        respuesta(200, { token: tokenDePrueba(), id: 1, nombre: 'Admin Vulkania', email: 'admin@vulkania.cl', rol: 'ADMIN' })
    });
    const { container } = renderizar();

    await completar(usuario, container);

    expect(await screen.findByText('Panel admin listo')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(CLAVE_SESION)).rol).toBe('ADMIN');
  });

  it('un CLIENTE inicia sesión y va al inicio, no al panel', async () => {
    const usuario = userEvent.setup();
    montarApi({
      'POST /usuarios/login': () =>
        respuesta(200, { token: tokenDePrueba(), id: 2, nombre: 'Cliente', email: 'c@vulkania.cl', rol: 'CLIENTE' })
    });
    const { container } = renderizar();

    await completar(usuario, container, 'c@vulkania.cl', 'abc123');

    expect(await screen.findByText('Inicio listo')).toBeInTheDocument();
  });

  it('credenciales incorrectas muestran el mensaje del backend y no guardan sesión', async () => {
    const usuario = userEvent.setup();
    montarApi({ 'POST /usuarios/login': () => respuesta(401, { mensaje: 'Credenciales inválidas.' }) });
    const { container } = renderizar();

    await completar(usuario, container, 'admin@vulkania.cl', 'incorrecta');

    expect(await screen.findByText('Credenciales inválidas.')).toBeInTheDocument();
    expect(localStorage.getItem(CLAVE_SESION)).toBeNull();
  });

  it('con el backend detenido informa que no se pudo conectar', async () => {
    const usuario = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const { container } = renderizar();

    await completar(usuario, container);

    expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeInTheDocument();
  });

  it('no envía la petición si faltan campos', async () => {
    const usuario = userEvent.setup();
    const api = montarApi({});
    renderizar();

    await usuario.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Ingresa tu correo y contraseña.')).toBeInTheDocument();
    expect(api).not.toHaveBeenCalled();
  });
});
