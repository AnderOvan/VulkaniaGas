// src/tests/helpers.js — utilidades compartidas por las pruebas de integración de la interfaz
import { vi } from 'vitest';
import { CLAVE_SESION } from '../services/api.js';

/** Respuesta falsa de fetch con el mismo contrato que usa la app (status, ok, json). */
export const respuesta = (status, cuerpo) => ({ status, ok: status >= 200 && status < 300, json: async () => cuerpo });

/** JWT de prueba con vencimiento en `segundos` (la firma solo la verifica el backend real). */
export const tokenDePrueba = (segundos = 3600) => {
  const b64 = (o) => btoa(JSON.stringify(o)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${b64({ alg: 'HS256' })}.${b64({ sub: 'admin@vulkania.cl', rol: 'ADMIN', exp: Math.floor(Date.now() / 1000) + segundos })}.firma`;
};

export const iniciarSesionDePrueba = (rol = 'ADMIN') =>
  localStorage.setItem(CLAVE_SESION, JSON.stringify({ nombre: 'Admin', rol, token: tokenDePrueba() }));

/** Reemplaza fetch por un enrutador falso: rutas = { 'GET /usuarios': () => respuesta(200, [...]) }. */
export const montarApi = (rutas) =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, opciones = {}) => {
    const clave = `${opciones.method || 'GET'} ${String(url).replace(/^https?:\/\/[^/]+\/api/, '')}`;
    const manejador = rutas[clave];
    return manejador ? manejador(opciones) : respuesta(404, { mensaje: `Sin ruta simulada: ${clave}` });
  });
