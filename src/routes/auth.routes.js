const express = require('express');
const router = express.Router();

const {
  register,
  login,
  perfil,
  adminTest
} = require('../controllers/auth.controller');

const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

router.post('/register', register);
router.post('/login', login);

router.get('/perfil', verificarToken, perfil);

router.get(
  '/admin-test',
  verificarToken,
  verificarRol('admin'),
  adminTest
);

module.exports = router;