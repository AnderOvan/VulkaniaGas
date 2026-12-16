-- Solo si tu base ya tenía productos de ejemplo con la categoría antigua "Cilindros".
-- Alinea la categoría con la que usa el frontend y valida el backend.
USE vulkania_gas_db;
UPDATE productos SET categoria = 'Cilindros Completos' WHERE categoria = 'Cilindros';
