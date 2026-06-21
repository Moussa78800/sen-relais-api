import { Router, Request, Response } from 'express';
import { FlightServiceReal } from '../services/flightServiceReal';

const router = Router();

/**
 * GET /api/flights/search
 * Rechercher des vols avec Aviationstack API
 */
router.get('/search', async (req: Request, res: Response) => {
  try {
    const { origin, destination, departureDate, adults = '1' } = req.query;

    if (!origin || !destination || !departureDate) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres manquants: origin, destination, departureDate',
      });
    }

    const flights = await FlightServiceReal.searchFlights({
      origin: origin as string,
      destination: destination as string,
      departureDate: departureDate as string,
      adults: parseInt(adults as string),
    });

    res.json({
      success: true,
      data: flights,
    });
  } catch (error: any) {
    console.error('❌ Erreur recherche vols:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Erreur lors de la recherche',
    });
  }
});

export default router;