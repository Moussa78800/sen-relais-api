import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './config/database';
import flightRoutes from './routes/flightRoutes';
import bookingRoutes from './routes/bookingRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/flights', flightRoutes);
app.use('/api/bookings', bookingRoutes); 
// Route de test
app.get('/', (req, res) => {
  res.json({ 
    message: '🛫 API SEN RELAIS - Réservation de billets d\'avion',
    version: '1.0.0',
    status: 'online',
    endpoints: {
      health: '/health',
      searchFlights: '/api/flights/search?origin=DSS&destination=CDG&departureDate=2026-07-15&adults=1',
      searchAirports: '/api/flights/airports?keyword=Dakar',
    }
  });
});

// Health check
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT NOW()');
    res.json({ 
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'unhealthy',
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

const port = Number(process.env.PORT) || 3001;

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Serveur SEN RELAIS démarré sur le port ${port}`);
  console.log(`📍 Accessible sur: http://0.0.0.0:${port}`);
  console.log(`📍 Accessible sur: http://192.168.1.13:${port}`);
});