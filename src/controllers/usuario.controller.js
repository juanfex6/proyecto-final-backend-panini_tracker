const { Usuario } = require('../models');

const listarUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({
      attributes: ['id', 'nombre', 'correo', 'rol', 'activo', 'createdAt', 'updatedAt'],
      order: [['id', 'ASC']]
    });

    return res.json({
      mensaje: 'Usuarios obtenidos correctamente',
      usuarios
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener usuarios',
      error: error.message
    });
  }
};

const obtenerUsuarioPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id, {
      attributes: ['id', 'nombre', 'correo', 'rol', 'activo', 'createdAt', 'updatedAt']
    });

    if (!usuario) {
      return res.status(404).json({
        mensaje: 'Usuario no encontrado'
      });
    }

    return res.json({
      mensaje: 'Usuario obtenido correctamente',
      usuario
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener usuario',
      error: error.message
    });
  }
};

const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, correo, rol, activo } = req.body;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({
        mensaje: 'Usuario no encontrado'
      });
    }

    await usuario.update({
      nombre: nombre ?? usuario.nombre,
      correo: correo ?? usuario.correo,
      rol: rol ?? usuario.rol,
      activo: activo ?? usuario.activo
    });

    return res.json({
      mensaje: 'Usuario actualizado correctamente',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
        activo: usuario.activo
      }
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al actualizar usuario',
      error: error.message
    });
  }
};

const desactivarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({
        mensaje: 'Usuario no encontrado'
      });
    }

    await usuario.update({
      activo: false
    });

    return res.json({
      mensaje: 'Usuario desactivado correctamente'
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al desactivar usuario',
      error: error.message
    });
  }
};

module.exports = {
  listarUsuarios,
  obtenerUsuarioPorId,
  actualizarUsuario,
  desactivarUsuario
};