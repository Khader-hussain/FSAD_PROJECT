import { sequelize } from './models/index.js';
import User from './models/User.js';

sequelize.authenticate()
  .then(() => User.findAll())
  .then(users => console.log(JSON.stringify(users.map(u => u.toJSON()), null, 2)))
  .catch(e => console.error(e))
  .finally(() => process.exit());
