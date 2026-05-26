const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const equipoRoutes = require('./routes/equipo.routes');
const laminaRoutes = require('./routes/lamina.routes');
const coleccionRoutes = require('./routes/coleccion.routes');
const intercambioRoutes = require('./routes/intercambio.routes');
const notificacionRoutes = require('./routes/notificacion.routes');
const usuarioRoutes = require('./routes/usuario.routes');
const catalogoRoutes = require('./routes/catalogo.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api', (req, res) => {
  res.json({
    mensaje: 'API PaniniTracker funcionando correctamente',
    version: '1.0.0'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/equipos', equipoRoutes);
app.use('/api/laminas', laminaRoutes);
app.use('/api/coleccion', coleccionRoutes);
app.use('/api/intercambios', intercambioRoutes);
app.use('/api/notificaciones', notificacionRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/catalogo', catalogoRoutes);
module.exports = app;