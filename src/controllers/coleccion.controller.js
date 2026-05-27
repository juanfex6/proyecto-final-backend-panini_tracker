const { ColeccionLamina, Lamina, Equipo } = require('../models');

const formatearTipo = (tipo) => {
  const tipos = {
    jugador: 'Jugador',
    escudo: 'Escudo',
    especial: 'Especial',
    estadio: 'Estadio'
  };

  return tipos[tipo] || tipo;
};
const obtenerMiColeccion = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;

    // 1. Traemos TODAS las láminas activas del catálogo
    const laminas = await Lamina.findAll({
      where: {
        activo: true
      },
      include: [
        {
          model: Equipo,
          as: 'equipo',
          attributes: ['id', 'nombre', 'sigla', 'grupo', 'bandera']
        }
      ],
      order: [['numero', 'ASC']]
    });

    // 2. Traemos solo los registros de colección del usuario actual
    const registrosColeccion = await ColeccionLamina.findAll({
      where: {
        usuario_id: usuarioId
      }
    });

    // 3. Creamos un mapa para consultar rápido por lamina_id
    const mapaColeccion = new Map();

    registrosColeccion.forEach((registro) => {
      mapaColeccion.set(registro.lamina_id, registro);
    });

    // 4. Combinamos catálogo + colección del usuario
    const laminasFormateadas = laminas.map((lamina) => {
      const registro = mapaColeccion.get(lamina.id);

      return {
        id: lamina.id,
        codigo: lamina.codigo,
        numero: lamina.numero,
        nombre: lamina.nombre_jugador,
        equipo: lamina.equipo ? lamina.equipo.nombre : null,
        sigla: lamina.equipo ? lamina.equipo.sigla : null,
        grupo: lamina.equipo ? lamina.equipo.grupo : null,
        bandera: lamina.equipo ? lamina.equipo.bandera : null,
        tipo: formatearTipo(lamina.tipo_lamina),
        posicion: lamina.posicion,

        // Si el usuario ya tiene registro, usamos sus datos.
        // Si no tiene registro, aparece como no obtenida.
        tiene: registro ? registro.tiene : false,
        repetidas: registro ? registro.cantidad_repetidas : 0
      };
    });

    return res.json({
      mensaje: 'Colección obtenida correctamente',
      laminas: laminasFormateadas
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

    const { tiene, cantidad_repetidas, repetidas } = req.body;

    const laminaIdNumber = Number(laminaId);

    if (Number.isNaN(laminaIdNumber)) {
      return res.status(400).json({
        mensaje: 'El id de la lámina no es válido'
      });
    }

    const valorRepetidas =
      cantidad_repetidas !== undefined && cantidad_repetidas !== null
        ? cantidad_repetidas
        : repetidas !== undefined && repetidas !== null
          ? repetidas
          : 0;

    const repetidasNumber = Number(valorRepetidas);

    if (Number.isNaN(repetidasNumber) || repetidasNumber < 0) {
      return res.status(400).json({
        mensaje: 'La cantidad de repetidas debe ser un número mayor o igual a 0'
      });
    }

    const lamina = await Lamina.findOne({
      where: {
        id: laminaIdNumber,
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
        lamina_id: laminaIdNumber
      },
      defaults: {
        tiene: tiene === undefined || tiene === null ? false : Boolean(tiene),
        cantidad_repetidas: repetidasNumber
      }
    });

    if (!creado) {
      await registro.update({
        tiene: tiene === undefined || tiene === null ? registro.tiene : Boolean(tiene),
        cantidad_repetidas: repetidasNumber
      });
    }

    return res.json({
      mensaje: creado
        ? 'Lámina agregada a la colección correctamente'
        : 'Registro de colección actualizado correctamente',
      lamina: {
        id: registro.lamina_id,
        tiene: registro.tiene,
        repetidas: registro.cantidad_repetidas
      }
    });
  } catch (error) {
    console.error('Error al actualizar colección:', error);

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