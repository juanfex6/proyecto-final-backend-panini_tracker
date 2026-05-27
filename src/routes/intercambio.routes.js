const express = require('express');
const router = express.Router();

const {
  crearIntercambio,
  listarIntercambios,
  listarEnviados,
  listarRecibidos,
  aceptarIntercambio,
  rechazarIntercambio,
  cancelarIntercambio,
  buscarCandidatosIntercambio
} = require('../controllers/intercambio.controller');

const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

router.use(verificarToken);
router.use(verificarRol('admin', 'coleccionista'));

router.post('/', crearIntercambio);

router.get('/', listarIntercambios);
router.get('/candidatos', buscarCandidatosIntercambio);
router.get('/enviados', listarEnviados);
router.get('/recibidos', listarRecibidos);

router.put('/:id/aceptar', aceptarIntercambio);
router.put('/:id/rechazar', rechazarIntercambio);
router.put('/:id/cancelar', cancelarIntercambio);
module.exports = router;