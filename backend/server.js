import express from 'express';
// mongoose removed
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/authRoutes.js';
import certRoutes from './routes/certRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { sequelize } from './models/index.js';

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());
// Serve uploads directory as static
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/certs', certRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.send('API is running...');
});

// Database Connection
const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  try {
    await sequelize.authenticate();
    console.log('Connected to MySQL via Sequelize');
    // Sync models (creates tables if they don't exist)
    await sequelize.sync({ force: false });
    console.log('Database synced');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
});
