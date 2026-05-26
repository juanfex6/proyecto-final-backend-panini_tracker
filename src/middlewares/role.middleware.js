const verificarRol = (...rolesPermitidos) => {
  return (req, res, next) => {
    try {
      if (!req.usuario) {
        return res.status(401).json({
          mensaje: 'Usuario no autenticado'
        });
      }

      if (!rolesPermitidos.includes(req.usuario.rol)) {
        return res.status(403).json({
          mensaje: 'No tienes permisos para acceder a esta ruta'
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        mensaje: 'Error al verificar rol',
        error: error.message
      });
    }
  };
};

module.exports = verificarRol;