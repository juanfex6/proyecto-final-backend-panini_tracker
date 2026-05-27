const { Op } = require('sequelize');

const {
  Intercambio,
  ColeccionLamina,
  Lamina,
  Usuario,
  Equipo,
  Notificacion
} = require('../models');

const crearIntercambio = async (req, res) => {
  try {
    const usuarioOfertanteId = req.usuario.id;

    const {
      usuario_receptor_id,
      lamina_ofrecida_id,
      lamina_solicitada_id
    } = req.body;

    if (!usuario_receptor_id || !lamina_ofrecida_id || !lamina_solicitada_id) {
      return res.status(400).json({
        mensaje: 'Usuario receptor, lámina ofrecida y lámina solicitada son obligatorios'
      });
    }

    if (usuarioOfertanteId === Number(usuario_receptor_id)) {
      return res.status(400).json({
        mensaje: 'No puedes crear un intercambio contigo mismo'
      });
    }

    const receptor = await Usuario.findOne({
      where: {
        id: usuario_receptor_id,
        activo: true
      }
    });

    if (!receptor) {
      return res.status(404).json({
        mensaje: 'El usuario receptor no existe o está inactivo'
      });
    }

    const laminaOfrecida = await Lamina.findOne({
      where: {
        id: lamina_ofrecida_id,
        activo: true
      }
    });

    if (!laminaOfrecida) {
      return res.status(404).json({
        mensaje: 'La lámina ofrecida no existe o está inactiva'
      });
    }

    const laminaSolicitada = await Lamina.findOne({
      where: {
        id: lamina_solicitada_id,
        activo: true
      }
    });

    if (!laminaSolicitada) {
      return res.status(404).json({
        mensaje: 'La lámina solicitada no existe o está inactiva'
      });
    }

    const coleccionOfertante = await ColeccionLamina.findOne({
      where: {
        usuario_id: usuarioOfertanteId,
        lamina_id: lamina_ofrecida_id,
        tiene: true
      }
    });

    if (!coleccionOfertante || coleccionOfertante.cantidad_repetidas <= 0) {
      return res.status(400).json({
        mensaje: 'No puedes ofrecer una lámina que no tienes repetida'
      });
    }

    const coleccionReceptor = await ColeccionLamina.findOne({
      where: {
        usuario_id: usuario_receptor_id,
        lamina_id: lamina_solicitada_id,
        tiene: true
      }
    });

    if (!coleccionReceptor || coleccionReceptor.cantidad_repetidas <= 0) {
      return res.status(400).json({
        mensaje: 'El usuario receptor no tiene repetida la lámina solicitada'
      });
    }

    const intercambio = await Intercambio.create({
        usuario_ofertante_id: usuarioOfertanteId,
        usuario_receptor_id,
        lamina_ofrecida_id,
        lamina_solicitada_id,
        estado: 'pendiente'
    });

    await Notificacion.create({
        usuario_id: usuario_receptor_id,
        mensaje: 'Has recibido una solicitud de intercambio',
        tipo: 'nuevo_intercambio'
    });

    return res.status(201).json({
        mensaje: 'Intercambio creado correctamente',
        intercambio
   });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al crear intercambio',
      error: error.message
    });
  }
};

const listarIntercambios = async (req, res) => {
  try {
    const intercambios = await Intercambio.findAll({
      include: [
        {
          model: Usuario,
          as: 'usuario_ofertante',
          attributes: ['id', 'nombre', 'correo']
        },
        {
          model: Usuario,
          as: 'usuario_receptor',
          attributes: ['id', 'nombre', 'correo']
        },
        {
          model: Lamina,
          as: 'lamina_ofrecida',
          include: [
            {
              model: Equipo,
              as: 'equipo',
              attributes: ['id', 'nombre']
            }
          ]
        },
        {
          model: Lamina,
          as: 'lamina_solicitada',
          include: [
            {
              model: Equipo,
              as: 'equipo',
              attributes: ['id', 'nombre']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.json({
      mensaje: 'Intercambios obtenidos correctamente',
      intercambios
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener intercambios',
      error: error.message
    });
  }
};

const listarEnviados = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;

    const intercambios = await Intercambio.findAll({
      where: {
        usuario_ofertante_id: usuarioId
      },
      include: [
        {
          model: Usuario,
          as: 'usuario_receptor',
          attributes: ['id', 'nombre', 'correo']
        },
        {
          model: Lamina,
          as: 'lamina_ofrecida'
        },
        {
          model: Lamina,
          as: 'lamina_solicitada'
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.json({
      mensaje: 'Intercambios enviados obtenidos correctamente',
      intercambios
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener intercambios enviados',
      error: error.message
    });
  }
};

const listarRecibidos = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;

    const intercambios = await Intercambio.findAll({
      where: {
        usuario_receptor_id: usuarioId
      },
      include: [
        {
          model: Usuario,
          as: 'usuario_ofertante',
          attributes: ['id', 'nombre', 'correo']
        },
        {
          model: Lamina,
          as: 'lamina_ofrecida'
        },
        {
          model: Lamina,
          as: 'lamina_solicitada'
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.json({
      mensaje: 'Intercambios recibidos obtenidos correctamente',
      intercambios
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener intercambios recibidos',
      error: error.message
    });
  }
};

const aceptarIntercambio = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;
    const { id } = req.params;

    const intercambio = await Intercambio.findByPk(id);

    if (!intercambio) {
      return res.status(404).json({
        mensaje: 'Intercambio no encontrado'
      });
    }

    if (intercambio.usuario_receptor_id !== usuarioId) {
      return res.status(403).json({
        mensaje: 'Solo el usuario receptor puede aceptar este intercambio'
      });
    }

    if (intercambio.estado !== 'pendiente') {
      return res.status(400).json({
        mensaje: 'Solo se pueden aceptar intercambios pendientes'
      });
    }

    const coleccionOfertanteOfrecida = await ColeccionLamina.findOne({
      where: {
        usuario_id: intercambio.usuario_ofertante_id,
        lamina_id: intercambio.lamina_ofrecida_id,
        tiene: true
      }
    });

    const coleccionReceptorSolicitada = await ColeccionLamina.findOne({
      where: {
        usuario_id: intercambio.usuario_receptor_id,
        lamina_id: intercambio.lamina_solicitada_id,
        tiene: true
      }
    });

    if (!coleccionOfertanteOfrecida || coleccionOfertanteOfrecida.cantidad_repetidas <= 0) {
      return res.status(400).json({
        mensaje: 'El ofertante ya no tiene repetida la lámina ofrecida'
      });
    }

    if (!coleccionReceptorSolicitada || coleccionReceptorSolicitada.cantidad_repetidas <= 0) {
      return res.status(400).json({
        mensaje: 'El receptor ya no tiene repetida la lámina solicitada'
      });
    }

    let coleccionOfertanteSolicitada = await ColeccionLamina.findOne({
      where: {
        usuario_id: intercambio.usuario_ofertante_id,
        lamina_id: intercambio.lamina_solicitada_id
      }
    });

    let coleccionReceptorOfrecida = await ColeccionLamina.findOne({
      where: {
        usuario_id: intercambio.usuario_receptor_id,
        lamina_id: intercambio.lamina_ofrecida_id
      }
    });

    await coleccionOfertanteOfrecida.update({
      cantidad_repetidas: coleccionOfertanteOfrecida.cantidad_repetidas - 1
    });

    await coleccionReceptorSolicitada.update({
      cantidad_repetidas: coleccionReceptorSolicitada.cantidad_repetidas - 1
    });

    if (coleccionOfertanteSolicitada) {
      await coleccionOfertanteSolicitada.update({
        tiene: true
      });
    } else {
      coleccionOfertanteSolicitada = await ColeccionLamina.create({
        usuario_id: intercambio.usuario_ofertante_id,
        lamina_id: intercambio.lamina_solicitada_id,
        tiene: true,
        cantidad_repetidas: 0
      });
    }

    if (coleccionReceptorOfrecida) {
      await coleccionReceptorOfrecida.update({
        tiene: true
      });
    } else {
      coleccionReceptorOfrecida = await ColeccionLamina.create({
        usuario_id: intercambio.usuario_receptor_id,
        lamina_id: intercambio.lamina_ofrecida_id,
        tiene: true,
        cantidad_repetidas: 0
      });
    }

    await intercambio.update({
      estado: 'aceptado'
    });
    await Notificacion.create({
        usuario_id: intercambio.usuario_ofertante_id,
        mensaje: 'Tu intercambio fue aceptado',
        tipo: 'intercambio_aceptado'
    });

    return res.json({
      mensaje: 'Intercambio aceptado correctamente',
      intercambio
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al aceptar intercambio',
      error: error.message
    });
  }
};

const rechazarIntercambio = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;
    const { id } = req.params;

    const intercambio = await Intercambio.findByPk(id);

    if (!intercambio) {
      return res.status(404).json({
        mensaje: 'Intercambio no encontrado'
      });
    }

    if (intercambio.usuario_receptor_id !== usuarioId) {
      return res.status(403).json({
        mensaje: 'Solo el usuario receptor puede rechazar este intercambio'
      });
    }

    if (intercambio.estado !== 'pendiente') {
      return res.status(400).json({
        mensaje: 'Solo se pueden rechazar intercambios pendientes'
      });
    }

    await intercambio.update({
      estado: 'rechazado'
    });
    await Notificacion.create({
        usuario_id: intercambio.usuario_ofertante_id,
        mensaje: 'Tu intercambio fue rechazado',
        tipo: 'intercambio_rechazado'
    });

    return res.json({
      mensaje: 'Intercambio rechazado correctamente',
      intercambio
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al rechazar intercambio',
      error: error.message
    });
  }
};

const cancelarIntercambio = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;
    const { id } = req.params;

    const intercambio = await Intercambio.findByPk(id);

    if (!intercambio) {
      return res.status(404).json({
        mensaje: 'Intercambio no encontrado'
      });
    }

    if (intercambio.usuario_ofertante_id !== usuarioId) {
      return res.status(403).json({
        mensaje: 'Solo el usuario ofertante puede cancelar este intercambio'
      });
    }

    if (intercambio.estado !== 'pendiente') {
      return res.status(400).json({
        mensaje: 'Solo se pueden cancelar intercambios pendientes'
      });
    }

    await intercambio.update({
      estado: 'cancelado'
    });
    await Notificacion.create({
        usuario_id: intercambio.usuario_receptor_id,
        mensaje: 'Un intercambio pendiente fue cancelado',
        tipo: 'intercambio_cancelado'
    });

    return res.json({
      mensaje: 'Intercambio cancelado correctamente',
      intercambio
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al cancelar intercambio',
      error: error.message
    });
  }
};

const buscarCandidatosIntercambio = async (req, res) => {
  try {
    const usuarioActualId = req.usuario.id;

    const {
      lamina_ofrecida_id,
      lamina_solicitada_id
    } = req.query;

    if (!lamina_ofrecida_id || !lamina_solicitada_id) {
      return res.status(400).json({
        mensaje: 'Debes enviar la lámina ofrecida y la lámina solicitada'
      });
    }

    const laminaOfrecidaId = Number(lamina_ofrecida_id);
    const laminaSolicitadaId = Number(lamina_solicitada_id);

    if (laminaOfrecidaId === laminaSolicitadaId) {
      return res.status(400).json({
        mensaje: 'No puedes ofrecer y solicitar la misma lámina'
      });
    }

    const miLaminaOfrecida = await ColeccionLamina.findOne({
      where: {
        usuario_id: usuarioActualId,
        lamina_id: laminaOfrecidaId,
        tiene: true,
        cantidad_repetidas: {
          [Op.gt]: 0
        }
      }
    });

    if (!miLaminaOfrecida) {
      return res.status(400).json({
        mensaje: 'No tienes repetida la lámina que quieres ofrecer'
      });
    }

    const registros = await ColeccionLamina.findAll({
      where: {
        usuario_id: {
          [Op.ne]: usuarioActualId
        },
        lamina_id: laminaSolicitadaId,
        tiene: true,
        cantidad_repetidas: {
          [Op.gt]: 0
        }
      },
      include: [
        {
          model: Usuario,
          as: 'usuario',
          attributes: ['id', 'nombre', 'correo', 'activo']
        }
      ]
    });

    const candidatos = [];

    for (const registro of registros) {
      if (!registro.usuario || !registro.usuario.activo) {
        continue;
      }

      const estadoLaminaOfrecidaEnReceptor = await ColeccionLamina.findOne({
        where: {
          usuario_id: registro.usuario_id,
          lamina_id: laminaOfrecidaId
        }
      });

      const necesitaLaminaOfrecida =
        !estadoLaminaOfrecidaEnReceptor ||
        estadoLaminaOfrecidaEnReceptor.tiene === false;

      candidatos.push({
        id: registro.usuario.id,
        nombre: registro.usuario.nombre,
        correo: registro.usuario.correo,
        necesita_lamina_ofrecida: necesitaLaminaOfrecida
      });
    }

    return res.json({
      mensaje: 'Candidatos obtenidos correctamente',
      candidatos
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al buscar candidatos de intercambio',
      error: error.message
    });
  }
};

module.exports = {
  crearIntercambio,
  listarIntercambios,
  listarEnviados,
  listarRecibidos,
  aceptarIntercambio,
  rechazarIntercambio,
  cancelarIntercambio,
  buscarCandidatosIntercambio
};