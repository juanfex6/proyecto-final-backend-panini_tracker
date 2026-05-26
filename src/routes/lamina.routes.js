const express = require('express');
const router = express.Router();

const {
  listarLaminas,
  obtenerLaminaPorId,
  listarLaminasPorEquipo,
  crearLamina,
  actualizarLamina,
  eliminarLamina
} = require('../controllers/lamina.controller');

const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

// Rutas públicas
router.get('/', listarLaminas);
router.get('/equipo/:equipoId', listarLaminasPorEquipo);
router.get('/:id', obtenerLaminaPorId);

// Rutas solo administrador
router.post('/', verificarToken, verificarRol('admin'), crearLamina);
router.put('/:id', verificarToken, verificarRol('admin'), actualizarLamina);
router.delete('/:id', verificarToken, verificarRol('admin'), eliminarLamina);

module.exports = router;