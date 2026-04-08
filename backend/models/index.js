import sequelize from '../config/db.js';
import User from './User.js';
import Certification from './Certification.js';

// Define relationships
User.hasMany(Certification, { foreignKey: 'userId', onDelete: 'CASCADE' });
Certification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

export { sequelize, User, Certification };
