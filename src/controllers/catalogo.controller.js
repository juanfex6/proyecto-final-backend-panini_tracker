const { Equipo, Lamina } = require('../models');

const formatearTipo = (tipo) => {
  const tipos = {
    jugador: 'Jugador',
    escudo: 'Escudo',
    especial: 'Especial',
    estadio: 'Estadio'
  };

  return tipos[tipo] || tipo;
};

const obtenerCatalogoPublico = async (req, res) => {
  try {
    const equipos = await Equipo.findAll({
      where: {
        activo: true
      },
      attributes: ['id', 'nombre', 'sigla', 'grupo', 'bandera'],
      order: [['nombre', 'ASC']]
    });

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
      mensaje: 'Catálogo obtenido correctamente',
      equipos,
      laminas: laminasFormateadas
    });
  } catch (error) {
    return res.status(500).json({
      mensaje: 'Error al obtener catálogo',
      error: error.message
    });
  }
};

module.exports = {
  obtenerCatalogoPublico
};