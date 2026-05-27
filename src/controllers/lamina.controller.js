const { Lamina, Equipo } = require('../models');

const formatearTipo = (tipo) => {
  const tipos = {
    jugador: 'Jugador',
    escudo: 'Escudo',
    especial: 'Especial',
    estadio: 'Estadio'
  };

  return tipos[tipo] || tipo;
};

const listarLaminas = async (req, res) => {
  try {
    const { equipo_id, tipo_lamina, nombre } = req.query;

    const where = {
      activo: true
    };

    if (equipo_id) {
      where.equipo_id = equipo_id;
    }

    if (tipo_lamina) {
      where.tipo_lamina = tipo_lamina;
    }

    if (nombre) {
      where.nombre_jugador = nombre;
    }

    const laminas = await Lamina.findAll({
      where,
      include: [
        {
          model: Equipo,
          as: 'equipo',
          attributes: ['id', 'nombre', 'grupo','sigla', 'bandera']
        }
      ],
      order: [['numero', 'ASC']]
    });

    return res.json({
      mensaje: 'Láminas obtenidas correctamente',
      laminas
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener láminas',
      error: error.message
    });
  }
};

const obtenerLaminaPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const lamina = await Lamina.findOne({
      where: {
        id,
        activo: true
      },
      include: [
        {
          model: Equipo,
          as: 'equipo',
          attributes: ['id', 'nombre', 'grupo','sigla', 'bandera']
        }
      ]
    });

    if (!lamina) {
      return res.status(404).json({
        mensaje: 'Lámina no encontrada'
      });
    }

    return res.json({
      mensaje: 'Lámina obtenida correctamente',
      lamina
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener lámina',
      error: error.message
    });
  }
};

const listarLaminasPorEquipo = async (req, res) => {
  try {
    const { equipoId } = req.params;

    const laminas = await Lamina.findAll({
      where: {
        equipo_id: equipoId,
        activo: true
      },
      include: [
        {
          model: Equipo,
          as: 'equipo',
          attributes: ['id', 'nombre', 'grupo','sigla', 'bandera']
        }
      ],
      order: [['numero', 'ASC']]
    });

    return res.json({
      mensaje: 'Láminas del equipo obtenidas correctamente',
      laminas
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener láminas por equipo',
      error: error.message
    });
  }
};

const crearLamina = async (req, res) => {
  try {
    const {
      numero,
      nombre_jugador,
      posicion,
      tipo_lamina,
      equipo_id
    } = req.body;

    if (!numero || !nombre_jugador || !equipo_id) {
      return res.status(400).json({
        mensaje: 'Número, nombre del jugador y equipo son obligatorios'
      });
    }

    const equipo = await Equipo.findOne({
      where: {
        id: equipo_id,
        activo: true
      }
    });

    if (!equipo) {
      return res.status(404).json({
        mensaje: 'El equipo indicado no existe o está inactivo'
      });
    }

    const laminaExistente = await Lamina.findOne({
      where: { numero }
    });

    if (laminaExistente) {
      return res.status(400).json({
        mensaje: 'Ya existe una lámina con ese número'
      });
    }

    const nuevaLamina = await Lamina.create({
      numero,
      nombre_jugador,
      posicion,
      tipo_lamina: tipo_lamina || 'jugador',
      equipo_id
    });

    return res.status(201).json({
      mensaje: 'Lámina creada correctamente',
      lamina: nuevaLamina
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al crear lámina',
      error: error.message
    });
  }
};

const actualizarLamina = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      numero,
      nombre_jugador,
      posicion,
      tipo_lamina,
      equipo_id,
      activo
    } = req.body;

    const lamina = await Lamina.findByPk(id);

    if (!lamina) {
      return res.status(404).json({
        mensaje: 'Lámina no encontrada'
      });
    }

    if (equipo_id) {
      const equipo = await Equipo.findOne({
        where: {
          id: equipo_id,
          activo: true
        }
      });

      if (!equipo) {
        return res.status(404).json({
          mensaje: 'El equipo indicado no existe o está inactivo'
        });
      }
    }

    await lamina.update({
      numero: numero ?? lamina.numero,
      nombre_jugador: nombre_jugador ?? lamina.nombre_jugador,
      posicion: posicion ?? lamina.posicion,
      tipo_lamina: tipo_lamina ?? lamina.tipo_lamina,
      equipo_id: equipo_id ?? lamina.equipo_id,
      activo: activo ?? lamina.activo
    });

   const laminasFormateadas = laminas.map((lamina) => ({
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
  tiene: false,
  repetidas: 0
}));

return res.json({
  mensaje: 'Láminas obtenidas correctamente',
  laminas: laminasFormateadas
});
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al actualizar lámina',
      error: error.message
    });
  }
};

const eliminarLamina = async (req, res) => {
  try {
    const { id } = req.params;

    const lamina = await Lamina.findByPk(id);

    if (!lamina) {
      return res.status(404).json({
        mensaje: 'Lámina no encontrada'
      });
    }

    await lamina.update({
      activo: false
    });

    return res.json({
      mensaje: 'Lámina desactivada correctamente'
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al desactivar lámina',
      error: error.message
    });
  }
};

module.exports = {
  listarLaminas,
  obtenerLaminaPorId,
  listarLaminasPorEquipo,
  crearLamina,
  actualizarLamina,
  eliminarLamina
};