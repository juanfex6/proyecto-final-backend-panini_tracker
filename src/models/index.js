const Usuario = require('./Usuario');
const Equipo = require('./Equipo');
const Lamina = require('./Lamina');
const ColeccionLamina = require('./ColeccionLamina');
const Intercambio = require('./Intercambio');
const Notificacion = require('./Notificacion');

Equipo.hasMany(Lamina, {
  foreignKey: 'equipo_id',
  as: 'laminas'
});

Lamina.belongsTo(Equipo, {
  foreignKey: 'equipo_id',
  as: 'equipo'
});

Usuario.hasMany(ColeccionLamina, {
  foreignKey: 'usuario_id',
  as: 'coleccion'
});

ColeccionLamina.belongsTo(Usuario, {
  foreignKey: 'usuario_id',
  as: 'usuario'
});

Lamina.hasMany(ColeccionLamina, {
  foreignKey: 'lamina_id',
  as: 'colecciones'
});

ColeccionLamina.belongsTo(Lamina, {
  foreignKey: 'lamina_id',
  as: 'lamina'
});

Usuario.hasMany(Notificacion, {
  foreignKey: 'usuario_id',
  as: 'notificaciones'
});

Notificacion.belongsTo(Usuario, {
  foreignKey: 'usuario_id',
  as: 'usuario'
});
// Relaciones de intercambio

Usuario.hasMany(Intercambio, {
  foreignKey: 'usuario_ofertante_id',
  as: 'intercambios_enviados'
});

Intercambio.belongsTo(Usuario, {
  foreignKey: 'usuario_ofertante_id',
  as: 'usuario_ofertante'
});

Usuario.hasMany(Intercambio, {
  foreignKey: 'usuario_receptor_id',
  as: 'intercambios_recibidos'
});

Intercambio.belongsTo(Usuario, {
  foreignKey: 'usuario_receptor_id',
  as: 'usuario_receptor'
});

Lamina.hasMany(Intercambio, {
  foreignKey: 'lamina_ofrecida_id',
  as: 'intercambios_como_ofrecida'
});

Intercambio.belongsTo(Lamina, {
  foreignKey: 'lamina_ofrecida_id',
  as: 'lamina_ofrecida'
});

Lamina.hasMany(Intercambio, {
  foreignKey: 'lamina_solicitada_id',
  as: 'intercambios_como_solicitada'
});

Intercambio.belongsTo(Lamina, {
  foreignKey: 'lamina_solicitada_id',
  as: 'lamina_solicitada'
});

module.exports = {
  Usuario,
  Equipo,
  Lamina,
  ColeccionLamina,
  Intercambio,
  Notificacion
};