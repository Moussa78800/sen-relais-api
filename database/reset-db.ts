import pool from '../src/config/database';
import dotenv from 'dotenv';

dotenv.config();

async function resetDatabase() {
  console.log('⚠️  ATTENTION : Cette opération va supprimer TOUTES les données !\n');
  
  const answer = process.argv[2];
  if (answer !== '--confirm') {
    console.log('Pour confirmer, exécute : npm run db:reset -- --confirm');
    process.exit(0);
  }

  try {
    console.log('🗑️  Suppression des tables...');
    await pool.query(`
      DROP TABLE IF EXISTS tickets CASCADE;
      DROP TABLE IF EXISTS payments CASCADE;
      DROP TABLE IF EXISTS flight_segments CASCADE;
      DROP TABLE IF EXISTS passengers CASCADE;
      DROP TABLE IF EXISTS bookings CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);
    console.log('✅ Tables supprimées\n');
    console.log('🔄 Relance npm run db:init pour recréer la base.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur :', error);
    process.exit(1);
  }
}

resetDatabase();