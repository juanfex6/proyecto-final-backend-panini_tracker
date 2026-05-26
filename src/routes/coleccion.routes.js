const express = require('express');
const router = express.Router();

const {
  obtenerMiColeccion,
  marcarLamina,
  actualizarLaminaColeccion,
  obtenerProgreso,
  obtenerProgresoPorEquipo
} = require('../controllers/coleccion.controller');

const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

router.get(
  '/progreso/equipos',
  verificarToken,
  verificarRol('admin', 'coleccionista'),
  obtenerProgresoPorEquipo
);

router.get(
  '/progreso',
  verificarToken,
  verificarRol('admin', 'coleccionista'),
  obtenerProgreso
);

router.get(
  '/',
  verificarToken,
  verificarRol('admin', 'coleccionista'),
  obtenerMiColeccion
);

router.post(
  '/',
  verificarToken,
  verificarRol('admin', 'coleccionista'),
  marcarLamina
);

router.put(
  '/:laminaId',
  verificarToken,
  verificarRol('admin', 'coleccionista'),
  actualizarLaminaColeccion
);

module.exports = router;