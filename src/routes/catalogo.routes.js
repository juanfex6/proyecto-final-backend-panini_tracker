const express = require('express');
const router = express.Router();

const {
  obtenerCatalogoPublico
} = require('../controllers/catalogo.controller');

router.get('/', obtenerCatalogoPublico);

module.exports = router;