import pool from '../config/database';
import bcrypt from 'bcrypt';

export interface User {
  id?: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  phone?: string;
  country?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export const UserModel = {
  // Créer un nouvel utilisateur
  create: async (userData: Omit<User, 'id' | 'created_at' | 'updated_at'>) => {
    const { email, password_hash, first_name, last_name, phone, country } = userData;
    
    const query = `
      INSERT INTO users (email, password_hash, first_name, last_name, phone, country)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, email, first_name, last_name, phone, country, created_at
    `;
    
    const values = [email, password_hash, first_name, last_name, phone, country || 'SN'];
    const result = await pool.query(query, values);
    
    return result.rows[0];
  },

  // Trouver un utilisateur par email
  findByEmail: async (email: string) => {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await pool.query(query, [email]);
    return result.rows[0];
  },

  // Trouver un utilisateur par ID
  findById: async (id: string) => {
    const query = 'SELECT id, email, first_name, last_name, phone, country, created_at FROM users WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  // Hasher un mot de passe
  hashPassword: async (password: string): Promise<string> => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  },

  // Vérifier un mot de passe
  comparePassword: async (password: string, hash: string): Promise<boolean> => {
    return bcrypt.compare(password, hash);
  }
};