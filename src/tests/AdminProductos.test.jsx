// src/tests/AdminProductos.test.jsx
// Panel de productos conectado a la API: validaciones, errores del backend y backend caído.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AdminProductos } from '../pages/admin/AdminProductos.jsx';
import { iniciarSesionDePrueba, montarApi, respuesta } from '../tests/helpers.js';

const PRODUCTOS = [
  { id: 1, nombre: 'Cilindro Gas Licuado 5kg', descripcion: 'Camping', precio: 11990, stock: 25, categoria: 'Cilindros Completos', peso: '5 kg', destacado: false, imagen: '/img/gas-5kg.png' }
];

const llamadas = (espia, metodo) => espia.mock.calls.filter(([, op]) => (op?.method || 'GET') === metodo);

const completarFormulario = async (usuario, container, { nombre, precio, stock, peso }) => {
  await usuario.type(container.querySelector('#prod-nombre'), nombre);
  await usuario.type(container.querySelector('#prod-peso'), peso);
  await usuario.type(container.querySelector('#prod-precio'), precio);
  await usuario.type(container.querySelector('#prod-stock'), stock);
  await usuario.selectOptions(container.querySelector('#prod-categoria'), 'Cilindros Completos');
};

describe('AdminProductos (API simulada con fetch)', () => {
  beforeEach(() => {
    localStorage.clear();
    iniciarSesionDePrueba();
  });
  afterEach(() => vi.restoreAllMocks());

  it('lista los productos que entrega el backend', async () => {
    montarApi({ 'GET /productos': () => respuesta(200, PRODUCTOS) });
    render(<AdminProductos />);
    expect(await screen.findByText('Cilindro Gas Licuado 5kg')).toBeInTheDocument();
  });

  it('rechaza un precio inválido sin llamar al backend', async () => {
    const usuario = userEvent.setup();
    const api = montarApi({ 'GET /productos': () => respuesta(200, PRODUCTOS) });
    const { container } = render(<AdminProductos />);
    await screen.findByText('Cilindro Gas Licuado 5kg');

    await usuario.click(screen.getByRole('button', { name: /nuevo producto/i }));
    await completarFormulario(usuario, container, { nombre: 'Regulador', precio: '0', stock: '5', peso: '1 kg' });
    await usuario.click(screen.getByRole('button', { name: 'Crear producto' }));

    expect(await screen.findByText(/El precio debe ser un entero mayor a 0/)).toBeInTheDocument();
    expect(llamadas(api, 'POST')).toHaveLength(0);
  });

  it('crea un producto válido con POST', async () => {
    const usuario = userEvent.setup();
    const api = montarApi({
      'GET /productos': () => respuesta(200, PRODUCTOS),
      'POST /productos': () => respuesta(201, { id: 2 })
    });
    const { container } = render(<AdminProductos />);
    await screen.findByText('Cilindro Gas Licuado 5kg');

    await usuario.click(screen.getByRole('button', { name: /nuevo producto/i }));
    await completarFormulario(usuario, container, { nombre: 'Regulador de gas', precio: '15990', stock: '12', peso: '1 kg' });
    await usuario.click(screen.getByRole('button', { name: 'Crear producto' }));

    expect(await screen.findByText('Producto creado correctamente.')).toBeInTheDocument();
    expect(JSON.parse(llamadas(api, 'POST')[0][1].body)).toMatchObject({ nombre: 'Regulador de gas', precio: 15990, stock: 12 });
  });

  it('muestra el mensaje del backend cuando el nombre ya existe (409)', async () => {
    const usuario = userEvent.setup();
    montarApi({
      'GET /productos': () => respuesta(200, PRODUCTOS),
      'POST /productos': () => respuesta(409, { mensaje: 'Ya existe un producto con ese nombre.' })
    });
    const { container } = render(<AdminProductos />);
    await screen.findByText('Cilindro Gas Licuado 5kg');

    await usuario.click(screen.getByRole('button', { name: /nuevo producto/i }));
    await completarFormulario(usuario, container, { nombre: 'Otro nombre', precio: '9990', stock: '3', peso: '2 kg' });
    await usuario.click(screen.getByRole('button', { name: 'Crear producto' }));

    expect(await screen.findByText('Ya existe un producto con ese nombre.')).toBeInTheDocument();
  });

  it('con el backend detenido informa el error de conexión al guardar', async () => {
    const usuario = userEvent.setup();
    const api = montarApi({ 'GET /productos': () => respuesta(200, PRODUCTOS) });
    const { container } = render(<AdminProductos />);
    await screen.findByText('Cilindro Gas Licuado 5kg');

    // A partir de aquí el servidor "se cae": toda petición falla como un fetch sin conexión
    api.mockRejectedValue(new TypeError('Failed to fetch'));
    await usuario.click(screen.getByRole('button', { name: /nuevo producto/i }));
    await completarFormulario(usuario, container, { nombre: 'Regulador', precio: '9990', stock: '3', peso: '1 kg' });
    await usuario.click(screen.getByRole('button', { name: 'Crear producto' }));

    expect(await screen.findByText(/Error de conexión con el servidor/)).toBeInTheDocument();
    expect(screen.queryByText('Producto creado correctamente.')).not.toBeInTheDocument();
  });

  it('elimina un producto con DELETE tras confirmar', async () => {
    const usuario = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const api = montarApi({
      'GET /productos': () => respuesta(200, PRODUCTOS),
      'DELETE /productos/1': () => respuesta(200, { mensaje: 'ok' })
    });
    render(<AdminProductos />);
    await screen.findByText('Cilindro Gas Licuado 5kg');

    await usuario.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByText('Producto eliminado.')).toBeInTheDocument();
    expect(llamadas(api, 'DELETE')).toHaveLength(1);
  });
});
