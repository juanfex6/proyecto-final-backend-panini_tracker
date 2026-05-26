const express = require('express');
const router = express.Router();

const {
  obtenerNotificaciones,
  marcarLeida
} = require('../controllers/notificacion.controller');

const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

router.use(verificarToken);
router.use(verificarRol('admin', 'coleccionista'));

router.get('/', obtenerNotificaciones);
router.put('/:id/leida', marcarLeida);

module.exports = router;