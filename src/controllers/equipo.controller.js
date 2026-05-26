const Equipo = require('../models/Equipo');

const listarEquipos = async (req, res) => {
  try {
    const equipos = await Equipo.findAll({
      where: { activo: true },
      order: [['nombre', 'ASC']]
    });

    return res.json({
      mensaje: 'Equipos obtenidos correctamente',
      equipos
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener equipos',
      error: error.message
    });
  }
};

const obtenerEquipoPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const equipo = await Equipo.findOne({
      where: {
        id,
        activo: true
      }
    });

    if (!equipo) {
      return res.status(404).json({
        mensaje: 'Equipo no encontrado'
      });
    }

    return res.json({
      mensaje: 'Equipo obtenido correctamente',
      equipo
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener equipo',
      error: error.message
    });
  }
};

const crearEquipo = async (req, res) => {
  try {
    const { nombre, grupo, sigla, bandera } = req.body;

    if (!nombre || !sigla) {
      return res.status(400).json({
        mensaje: 'Nombre y sigla son obligatorios'
      });
    }

    const equipoExistente = await Equipo.findOne({
      where: { nombre }
    });

    if (equipoExistente) {
      return res.status(400).json({
        mensaje: 'Ya existe un equipo con ese nombre'
      });
    }

    const nuevoEquipo = await Equipo.create({
        nombre,
        grupo,
        sigla,
     bandera
    });

    return res.status(201).json({
      mensaje: 'Equipo creado correctamente',
      equipo: nuevoEquipo
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al crear equipo',
      error: error.message
    });
  }
};

const actualizarEquipo = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, grupo, sigla, bandera, activo } = req.body;

    const equipo = await Equipo.findByPk(id);

    if (!equipo) {
      return res.status(404).json({
        mensaje: 'Equipo no encontrado'
      });
    }

    await equipo.update({
      nombre: nombre ?? equipo.nombre,
      grupo: grupo ?? equipo.grupo,
      sigla: sigla ?? equipo.sigla,
      bandera: bandera ?? equipo.bandera,
      activo: activo ?? equipo.activo
    });

    return res.json({
      mensaje: 'Equipo actualizado correctamente',
      equipo
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al actualizar equipo',
      error: error.message
    });
  }
};

const eliminarEquipo = async (req, res) => {
  try {
    const { id } = req.params;

    const equipo = await Equipo.findByPk(id);

    if (!equipo) {
      return res.status(404).json({
        mensaje: 'Equipo no encontrado'
      });
    }

    await equipo.update({
      activo: false
    });

    return res.json({
      mensaje: 'Equipo desactivado correctamente'
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al desactivar equipo',
      error: error.message
    });
  }
};

module.exports = {
  listarEquipos,
  obtenerEquipoPorId,
  crearEquipo,
  actualizarEquipo,
  eliminarEquipo
};