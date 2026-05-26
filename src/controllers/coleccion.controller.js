const { ColeccionLamina, Lamina, Equipo } = require('../models');

const obtenerMiColeccion = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;

    const coleccion = await ColeccionLamina.findAll({
      where: {
        usuario_id: usuarioId
      },
      include: [
        {
          model: Lamina,
          as: 'lamina',
          include: [
            {
              model: Equipo,
              as: 'equipo',
              attributes: ['id', 'nombre', 'grupo', 'bandera']
            }
          ]
        }
      ],
      order: [[{ model: Lamina, as: 'lamina' }, 'numero', 'ASC']]
    });

    const coleccionFormateada = coleccion.map((registro) => ({
  id: registro.lamina.id,
  numero: registro.lamina.numero,
  nombre: registro.lamina.nombre_jugador,
  equipo: registro.lamina.equipo ? registro.lamina.equipo.nombre : null,
  sigla: registro.lamina.equipo ? registro.lamina.equipo.sigla : null,
  grupo: registro.lamina.equipo ? registro.lamina.equipo.grupo : null,
  bandera: registro.lamina.equipo ? registro.lamina.equipo.bandera : null,
  tipo: registro.lamina.tipo_lamina,
  posicion: registro.lamina.posicion,
  tiene: registro.tiene,
  repetidas: registro.cantidad_repetidas
}));

return res.json({
  mensaje: 'Colección obtenida correctamente',
  laminas: coleccionFormateada
});
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener colección',
      error: error.message
    });
  }
};

const marcarLamina = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;
    const { lamina_id, tiene, cantidad_repetidas } = req.body;

    if (!lamina_id) {
      return res.status(400).json({
        mensaje: 'El id de la lámina es obligatorio'
      });
    }

    const lamina = await Lamina.findOne({
      where: {
        id: lamina_id,
        activo: true
      }
    });

    if (!lamina) {
      return res.status(404).json({
        mensaje: 'La lámina no existe o está inactiva'
      });
    }

    const [registro, creado] = await ColeccionLamina.findOrCreate({
      where: {
        usuario_id: usuarioId,
        lamina_id
      },
      defaults: {
        tiene: tiene ?? true,
        cantidad_repetidas: cantidad_repetidas ?? 0
      }
    });

    if (!creado) {
      await registro.update({
        tiene: tiene ?? registro.tiene,
        cantidad_repetidas: cantidad_repetidas ?? registro.cantidad_repetidas
      });
    }

   return res.status(creado ? 201 : 200).json({
  mensaje: creado
    ? 'Lámina agregada a la colección correctamente'
    : 'Lámina actualizada en la colección correctamente',
  lamina: {
    id: registro.lamina_id,
    tiene: registro.tiene,
    repetidas: registro.cantidad_repetidas
  }
});
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al marcar lámina',
      error: error.message
    });
  }
};

const actualizarLaminaColeccion = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;
    const { laminaId } = req.params;
    const { tiene, cantidad_repetidas } = req.body;

    const registro = await ColeccionLamina.findOne({
      where: {
        usuario_id: usuarioId,
        lamina_id: laminaId
      }
    });

    if (!registro) {
      return res.status(404).json({
        mensaje: 'La lámina no está registrada en tu colección'
      });
    }

    await registro.update({
      tiene: tiene ?? registro.tiene,
      cantidad_repetidas: cantidad_repetidas ?? registro.cantidad_repetidas
    });

  return res.json({
  mensaje: 'Registro de colección actualizado correctamente',
  lamina: {
    id: registro.lamina_id,
    tiene: registro.tiene,
    repetidas: registro.cantidad_repetidas
  }
});
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al actualizar colección',
      error: error.message
    });
  }
};

const obtenerProgreso = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;

    const totalLaminas = await Lamina.count({
      where: {
        activo: true
      }
    });

    const laminasObtenidas = await ColeccionLamina.count({
      where: {
        usuario_id: usuarioId,
        tiene: true
      }
    });

    const registrosRepetidas = await ColeccionLamina.findAll({
      where: {
        usuario_id: usuarioId
      },
      attributes: ['cantidad_repetidas']
    });

    const totalRepetidas = registrosRepetidas.reduce((total, registro) => {
      return total + registro.cantidad_repetidas;
    }, 0);

    const porcentajeCompletado = totalLaminas === 0
      ? 0
      : Number(((laminasObtenidas / totalLaminas) * 100).toFixed(2));

    return res.json({
      mensaje: 'Progreso obtenido correctamente',
      progreso: {
        total_laminas: totalLaminas,
        laminas_obtenidas: laminasObtenidas,
        laminas_faltantes: totalLaminas - laminasObtenidas,
        total_repetidas: totalRepetidas,
        porcentaje_completado: porcentajeCompletado
      }
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener progreso',
      error: error.message
    });
  }
};

const obtenerProgresoPorEquipo = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;

    const equipos = await Equipo.findAll({
      where: {
        activo: true
      },
      include: [
        {
          model: Lamina,
          as: 'laminas',
          where: {
            activo: true
          },
          required: false,
          attributes: ['id', 'numero', 'nombre_jugador']
        }
      ],
      order: [['nombre', 'ASC']]
    });

    const progresoPorEquipo = [];

    for (const equipo of equipos) {
      const laminasDelEquipo = equipo.laminas || [];

      const totalLaminas = laminasDelEquipo.length;

      const idsLaminas = laminasDelEquipo.map((lamina) => lamina.id);

      const laminasObtenidas = idsLaminas.length === 0
        ? 0
        : await ColeccionLamina.count({
            where: {
              usuario_id: usuarioId,
              lamina_id: idsLaminas,
              tiene: true
            }
          });

      const porcentajeCompletado = totalLaminas === 0
        ? 0
        : Number(((laminasObtenidas / totalLaminas) * 100).toFixed(2));

      progresoPorEquipo.push({
        equipo_id: equipo.id,
        equipo: equipo.nombre,
        grupo: equipo.grupo,
        bandera: equipo.bandera,
        total_laminas: totalLaminas,
        laminas_obtenidas: laminasObtenidas,
        laminas_faltantes: totalLaminas - laminasObtenidas,
        porcentaje_completado: porcentajeCompletado
      });
    }

    return res.json({
      mensaje: 'Progreso por equipo obtenido correctamente',
      progreso_por_equipo: progresoPorEquipo
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener progreso por equipo',
      error: error.message
    });
  }
};

module.exports = {
  obtenerMiColeccion,
  marcarLamina,
  actualizarLaminaColeccion,
  obtenerProgreso,
  obtenerProgresoPorEquipo
};