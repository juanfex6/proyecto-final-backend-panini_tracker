const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Equipo = sequelize.define('Equipo', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },

  grupo: {
    type: DataTypes.STRING(10),
    allowNull: true
  },

  bandera: {
    type: DataTypes.STRING(255),
    allowNull: true
  },

 sigla: {
  type: DataTypes.STRING(10),
  allowNull: true,
  unique: true
},


  activo: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
}, {
  tableName: 'equipos',
  timestamps: true
});

module.exports = Equipo;