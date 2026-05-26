const express = require('express');
const router = express.Router();

const {
  listarUsuarios,
  obtenerUsuarioPorId,
  actualizarUsuario,
  desactivarUsuario
} = require('../controllers/usuario.controller');

const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

router.use(verificarToken);
router.use(verificarRol('admin'));

router.get('/', listarUsuarios);
router.get('/:id', obtenerUsuarioPorId);
router.put('/:id', actualizarUsuario);
router.delete('/:id', desactivarUsuario);

module.exports = router;