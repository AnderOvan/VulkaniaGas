// src/tests/Productos.test.jsx
// Protocolo EFT: con el backend caído la app informa el error y NO simula datos locales.
import { render, screen } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { Productos } from '../pages/Productos.jsx';

describe('Catálogo público', () => {
  afterEach(() => vi.restoreAllMocks());

  it('muestra los productos que entrega el backend', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [{ id: 1, nombre: 'Cilindro 11kg', descripcion: 'Estándar', precio: 19990, stock: 40 }]
    });
    render(<Productos />);
    expect(await screen.findByText('Cilindro 11kg')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('con el backend detenido informa el error y no muestra productos', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    render(<Productos />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/No se pudo cargar el catálogo/);
    expect(screen.queryByText('Cilindro 11kg')).not.toBeInTheDocument();
  });

  it('si el servidor responde con error también lo informa', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
    render(<Productos />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
