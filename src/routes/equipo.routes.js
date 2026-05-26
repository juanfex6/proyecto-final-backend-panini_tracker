const express = require('express');
const router = express.Router();

const {
  listarEquipos,
  obtenerEquipoPorId,
  crearEquipo,
  actualizarEquipo,
  eliminarEquipo
} = require('../controllers/equipo.controller');

const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

// Rutas públicas
router.get('/', listarEquipos);
router.get('/:id', obtenerEquipoPorId);

// Rutas solo para administrador
router.post('/', verificarToken, verificarRol('admin'), crearEquipo);
router.put('/:id', verificarToken, verificarRol('admin'), actualizarEquipo);
router.delete('/:id', verificarToken, verificarRol('admin'), eliminarEquipo);

module.exports = router;