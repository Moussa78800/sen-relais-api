import pool from '../config/database';

export interface Booking {
  id?: string;
  user_id: string;
  booking_reference: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'refunded';
  total_amount: number;
  currency?: string;
  commission_amount?: number;
  departure_date: Date;
  return_date?: Date;
  created_at?: Date;
  updated_at?: Date;
}

export const BookingModel = {
  // Créer une réservation
  create: async (bookingData: Omit<Booking, 'id' | 'created_at' | 'updated_at'>) => {
    const { 
      user_id, booking_reference, status, total_amount, 
      currency, commission_amount, departure_date, return_date 
    } = bookingData;
    
    const query = `
      INSERT INTO bookings (
        user_id, booking_reference, status, total_amount, 
        currency, commission_amount, departure_date, return_date
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    
    const values = [
      user_id, booking_reference, status, total_amount,
      currency || 'XOF', commission_amount, departure_date, return_date
    ];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // Trouver une réservation par référence
  findByReference: async (reference: string) => {
    const query = `
      SELECT b.*, u.email, u.first_name, u.last_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      WHERE b.booking_reference = $1
    `;
    const result = await pool.query(query, [reference]);
    return result.rows[0];
  },

  // Trouver toutes les réservations d'un utilisateur
  findByUserId: async (userId: string) => {
    const query = `
      SELECT * FROM bookings 
      WHERE user_id = $1 
      ORDER BY booking_date DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  },

  // Mettre à jour le statut
  updateStatus: async (id: string, status: string) => {
    const query = `
      UPDATE bookings 
      SET status = $1, updated_at = NOW() 
      WHERE id = $2 
      RETURNING *
    `;
    const result = await pool.query(query, [status, id]);
    return result.rows[0];
  },

  // Générer une référence de réservation aléatoire
  generateReference: (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
};