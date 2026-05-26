const { Notificacion } = require('../models');

const obtenerNotificaciones = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;

    const notificaciones = await Notificacion.findAll({
      where: {
        usuario_id: usuarioId
      },
      order: [['createdAt', 'DESC']]
    });

    return res.json({
      mensaje: 'Notificaciones obtenidas correctamente',
      notificaciones
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener notificaciones',
      error: error.message
    });
  }
};

const marcarLeida = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;
    const { id } = req.params;

    const notificacion = await Notificacion.findOne({
      where: {
        id,
        usuario_id: usuarioId
      }
    });

    if (!notificacion) {
      return res.status(404).json({
        mensaje: 'Notificación no encontrada'
      });
    }

    await notificacion.update({
      leida: true
    });

    return res.json({
      mensaje: 'Notificación marcada como leída',
      notificacion
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al actualizar notificación',
      error: error.message
    });
  }
};

module.exports = {
  obtenerNotificaciones,
  marcarLeida
};