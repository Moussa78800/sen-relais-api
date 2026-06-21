import sgMail from '@sendgrid/mail';
import dotenv from 'dotenv';

dotenv.config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export interface BookingEmailData {
  to: string;
  toName: string;
  bookingReference: string;
  flight: {
    departure: {
      airport: string;
      time: string;
    };
    arrival: {
      airport: string;
      time: string;
    };
    airline: string;
    flightNumber: string;
    cabinClass: string;
  };
  passengers: Array<{
    firstName: string;
    lastName: string;
    passportNumber: string;
  }>;
  totalPrice: string;
  currency: string;
  paymentMethod: string;
}

export const EmailService = {
  /**
   * Envoyer l'email de confirmation au client
   */
  sendBookingConfirmation: async (data: BookingEmailData) => {
    try {
      const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('fr-FR', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      };

      const passengersList = data.passengers
        .map(
          (p) => `
          <tr>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">${p.firstName} ${p.lastName}</td>
            <td style="padding: 10px; border: 1px solid #e5e7eb;">${p.passportNumber}</td>
          </tr>
        `
        )
        .join('');

      const paymentMethodName = {
        wave: 'Wave',
        orange_money: 'Orange Money',
        free_money: 'Free Money',
        card: 'Carte bancaire',
      }[data.paymentMethod] || data.paymentMethod;

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <title>Confirmation de réservation</title>
          </head>
          <body style="font-family: Arial, sans-serif; background-color: #f3f4f6; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden;">
              
              <!-- Header -->
              <div style="background-color: #2563eb; color: white; padding: 30px; text-align: center;">
                <h1 style="margin: 0; font-size: 28px;">✈️ SEN RELAIS</h1>
                <p style="margin: 10px 0 0 0; opacity: 0.9;">Votre réservation est confirmée !</p>
              </div>

              <!-- Content -->
              <div style="padding: 30px;">
                <h2 style="color: #111827; margin-top: 0;">Bonjour ${data.toName},</h2>
                <p style="color: #4b5563; line-height: 1.6;">
                  Merci pour votre réservation ! Voici les détails de votre vol :
                </p>

                <!-- Référence -->
                <div style="background-color: #eff6ff; border-left: 4px solid #2563eb; padding: 20px; margin: 20px 0; border-radius: 4px;">
                  <p style="margin: 0; color: #6b7280; font-size: 14px;">Référence de réservation</p>
                  <p style="margin: 5px 0 0 0; font-size: 24px; font-weight: bold; color: #2563eb;">
                    ${data.bookingReference}
                  </p>
                </div>

                <!-- Vol -->
                <h3 style="color: #111827; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
                  Détails du vol
                </h3>
                <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
                  <tr>
                    <td style="padding: 10px; color: #6b7280; width: 40%;">Départ</td>
                    <td style="padding: 10px; color: #111827; font-weight: 500;">
                      ${data.flight.departure.airport} - ${formatDate(data.flight.departure.time)}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px; color: #6b7280;">Arrivée</td>
                    <td style="padding: 10px; color: #111827; font-weight: 500;">
                      ${data.flight.arrival.airport} - ${formatDate(data.flight.arrival.time)}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px; color: #6b7280;">Compagnie</td>
                    <td style="padding: 10px; color: #111827; font-weight: 500;">
                      ${data.flight.airline} ${data.flight.flightNumber}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px; color: #6b7280;">Classe</td>
                    <td style="padding: 10px; color: #111827; font-weight: 500;">
                      ${data.flight.cabinClass}
                    </td>
                  </tr>
                </table>

                <!-- Passagers -->
                <h3 style="color: #111827; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; margin-top: 30px;">
                  Passagers
                </h3>
                <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
                  <thead>
                    <tr style="background-color: #f9fafb;">
                      <th style="padding: 10px; text-align: left; border: 1px solid #e5e7eb; color: #374151;">Nom</th>
                      <th style="padding: 10px; text-align: left; border: 1px solid #e5e7eb; color: #374151;">Passeport</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${passengersList}
                  </tbody>
                </table>

                <!-- Paiement -->
                <h3 style="color: #111827; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; margin-top: 30px;">
                  Paiement
                </h3>
                <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
                  <tr>
                    <td style="padding: 10px; color: #6b7280;">Méthode de paiement</td>
                    <td style="padding: 10px; color: #111827; font-weight: 500;">${paymentMethodName}</td>
                  </tr>
                  <tr style="background-color: #f9fafb;">
                    <td style="padding: 10px; color: #6b7280;">Montant total</td>
                    <td style="padding: 10px; color: #2563eb; font-weight: bold; font-size: 18px;">
                      ${data.totalPrice} ${data.currency}
                    </td>
                  </tr>
                </table>

                <!-- Note -->
                <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px;">
                  <p style="margin: 0; color: #92400e; font-size: 14px;">
                    <strong>⚠️ Important :</strong> Conservez cet email et présentez-le à l'aéroport avec votre passeport.
                  </p>
                </div>

                <p style="color: #4b5563; line-height: 1.6; margin-top: 30px;">
                  Nous vous souhaitons un excellent vol !<br>
                  L'équipe <strong>SEN RELAIS</strong>
                </p>
              </div>

              <!-- Footer -->
              <div style="background-color: #f9fafb; padding: 20px; text-align: center; color: #6b7280; font-size: 12px;">
                <p style="margin: 0;">© 2026 SEN RELAIS - Tous droits réservés</p>
                <p style="margin: 5px 0 0 0;">Dakar, Sénégal</p>
              </div>
            </div>
          </body>
        </html>
      `;

      const msg = {
        to: data.to,
        from: {
          email: process.env.SENDGRID_FROM_EMAIL!,
          name: process.env.SENDGRID_FROM_NAME!,
        },
        subject: `Confirmation de réservation ${data.bookingReference} - SEN RELAIS`,
        text: `Bonjour ${data.toName},\n\nVotre réservation ${data.bookingReference} est confirmée.\n\nVol : ${data.flight.departure.airport} → ${data.flight.arrival.airport}\nDate : ${formatDate(data.flight.departure.time)}\n\nMerci de votre confiance !\nSEN RELAIS`,
        html: htmlContent,
      };

      await sgMail.send(msg);
      console.log(`✅ Email de confirmation envoyé à ${data.to}`);
      return { success: true };
    } catch (error: any) {
      console.error('❌ Erreur envoi email:', error.response?.body || error.message);
      throw new Error("Impossible d'envoyer l'email de confirmation");
    }
  },

  /**
   * Envoyer une notification à SEN RELAIS
   */
  sendNotificationToAgency: async (data: BookingEmailData) => {
    try {
      const msg = {
        to: 'contact@senrelais.com', // À remplacer par le vrai email de SEN RELAIS
        from: {
          email: process.env.SENDGRID_FROM_EMAIL!,
          name: process.env.SENDGRID_FROM_NAME!,
        },
        subject: `Nouvelle réservation ${data.bookingReference}`,
        text: `Nouvelle réservation reçue :\n\nRéférence : ${data.bookingReference}\nClient : ${data.toName} (${data.to})\nVol : ${data.flight.departure.airport} → ${data.flight.arrival.airport}\nMontant : ${data.totalPrice} ${data.currency}\nPassagers : ${data.passengers.length}`,
      };

      await sgMail.send(msg);
      console.log(`✅ Notification envoyée à SEN RELAIS`);
      return { success: true };
    } catch (error: any) {
      console.error('❌ Erreur notification agence:', error.message);
      throw error;
    }
  },
};