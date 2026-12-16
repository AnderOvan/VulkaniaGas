import React, { useState, useEffect } from 'react';
import { API_BASE } from '../services/api';

export const Productos = () => {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetch(`${API_BASE}/productos`)
            .then((res) => {
                if (!res.ok) throw new Error('Respuesta no válida del servidor');
                return res.json();
            })
            .then((data) => setProductos(data))
            .catch(() => setError('No se pudo cargar el catálogo. Verifica que el servidor esté activo.'))
            .finally(() => setCargando(false));
    }, []);

    if (cargando) {
        return <p style={{ color: '#F5F5F8', textAlign: 'center', padding: '2rem' }}>Cargando catálogo...</p>;
    }

    return (
        <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto' }}>
            <h1 style={{ color: '#F5F5F8', marginBottom: '1.5rem' }}>
                Catálogo <span style={{ color: '#FF3B00' }}>Vulkania Gas</span>
            </h1>

            {error && (
                <div role="alert" style={{ color: '#FF8A65', border: '1px solid #FF3B00', padding: '1rem', marginBottom: '1.5rem' }}>
                    {error}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
                {productos.map((prod) => (
                    <div key={prod.id} style={{ backgroundColor: '#18181E', border: '1px solid #2A2A35', borderRadius: '10px', padding: '1.2rem', color: '#F5F5F8' }}>
                        <h3>{prod.nombre}</h3>
                        <p style={{ color: '#A0A0AB' }}>{prod.descripcion}</p>
                        <p style={{ color: '#FF8800', fontWeight: 'bold' }}>${Number(prod.precio).toLocaleString('es-CL')}</p>
                        <span style={{ color: prod.stock > 0 ? '#4ADE80' : '#FF3B00' }}>
              {prod.stock > 0 ? `Stock disponible: ${prod.stock}` : 'Agotado'}
            </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Productos;