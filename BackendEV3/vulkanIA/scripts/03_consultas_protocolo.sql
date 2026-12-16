-- Consultas para verificar en la base de datos cada paso del protocolo de integración.
USE vulkania_gas_db;
SELECT id, nombre, email, rol, estado FROM usuarios;                       -- sesión y cuentas
SELECT id, nombre, precio, stock, categoria FROM productos ORDER BY id DESC; -- alta, modificación y baja
SELECT COUNT(*) AS admins_activos FROM usuarios WHERE rol = 'ADMIN' AND estado = 'ACTIVO';
