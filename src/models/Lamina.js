const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Lamina = sequelize.define('Lamina', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  codigo: {
  type: DataTypes.STRING(30),
  allowNull: true
},

  numero: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true
  },

  nombre_jugador: {
    type: DataTypes.STRING(150),
    allowNull: false
  },

  posicion: {
    type: DataTypes.STRING(50),
    allowNull: true
  },

  tipo_lamina: {
    type: DataTypes.ENUM('jugador', 'escudo', 'especial', 'estadio'),
    allowNull: false,
    defaultValue: 'jugador'
  },

  equipo_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'equipos',
      key: 'id'
    }
  },

  activo: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
}, {
  tableName: 'laminas',
  timestamps: true
});

module.exports = Lamina;