import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Certification = sequelize.define('Certification', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  // Note: user relationship will be handled by index.js by defining belongsTo
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  issuingOrg: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  issueDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  expiryDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  documentUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  timestamps: true,
});

export default Certification;
