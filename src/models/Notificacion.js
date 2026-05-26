const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Notificacion = sequelize.define('Notificacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  },

  mensaje: {
    type: DataTypes.STRING(500),
    allowNull: false
  },

  tipo: {
    type: DataTypes.ENUM(
      'nuevo_intercambio',
      'intercambio_aceptado',
      'intercambio_rechazado',
      'intercambio_cancelado'
    ),
    allowNull: false
  },

  leida: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'notificaciones',
  timestamps: true
});

module.exports = Notificacion;