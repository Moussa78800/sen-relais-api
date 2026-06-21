import { Router, Request, Response } from 'express';
import { EmailService, BookingEmailData } from '../services/emailService';
import { BookingModel } from '../models/Booking';

const router = Router();

/**
 * POST /api/bookings/confirm
 * Confirmer une réservation et envoyer l'email
 */
router.post('/confirm', async (req: Request, res: Response) => {
  try {
    const {
      bookingReference,
      contactInfo,
      passengers,
      flight,
      paymentMethod,
    } = req.body;

    // Validation
    if (!bookingReference || !contactInfo?.email || !passengers || !flight) {
      return res.status(400).json({
        success: false,
        error: 'Données de réservation incomplètes',
      });
    }

    const mainSegment = flight.itineraries[0].segments[0];

    const emailData: BookingEmailData = {
      to: contactInfo.email,
      toName: passengers[0].firstName,
      bookingReference,
      flight: {
        departure: {
          airport: mainSegment.departure.iataCode,
          time: mainSegment.departure.at,
        },
        arrival: {
          airport: mainSegment.arrival.iataCode,
          time: mainSegment.arrival.at,
        },
        airline: mainSegment.carrierCode,
        flightNumber: mainSegment.flightNumber,
        cabinClass: mainSegment.cabinClass,
      },
      passengers: passengers.map((p: any) => ({
        firstName: p.firstName,
        lastName: p.lastName,
        passportNumber: p.passportNumber,
      })),
      totalPrice: flight.price.grandTotal,
      currency: flight.price.currency,
      paymentMethod,
    };

    // Envoyer l'email au client
    await EmailService.sendBookingConfirmation(emailData);

    // Envoyer la notification à SEN RELAIS
    try {
      await EmailService.sendNotificationToAgency(emailData);
    } catch (error) {
      console.warn('⚠️ Notification agence échouée, mais email client OK');
    }

    res.json({
      success: true,
      message: 'Réservation confirmée et email envoyé',
      bookingReference,
    });
  } catch (error: any) {
    console.error('❌ Erreur confirmation:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Erreur lors de la confirmation',
    });
  }
});

export default router;