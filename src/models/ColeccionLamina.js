const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ColeccionLamina = sequelize.define('ColeccionLamina', {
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

  lamina_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'laminas',
      key: 'id'
    }
  },

  tiene: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },

  cantidad_repetidas: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  }
}, {
  tableName: 'coleccion_laminas',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['usuario_id', 'lamina_id']
    }
  ]
});

module.exports = ColeccionLamina;