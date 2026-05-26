const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Intercambio = sequelize.define('Intercambio', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  usuario_ofertante_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  },

  usuario_receptor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  },

  lamina_ofrecida_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'laminas',
      key: 'id'
    }
  },

  lamina_solicitada_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'laminas',
      key: 'id'
    }
  },

  estado: {
    type: DataTypes.ENUM('pendiente', 'aceptado', 'rechazado', 'cancelado'),
    allowNull: false,
    defaultValue: 'pendiente'
  }
}, {
  tableName: 'intercambios',
  timestamps: true
});

module.exports = Intercambio;