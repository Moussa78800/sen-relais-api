import fs from 'fs';
import path from 'path';
import pool from '../src/config/database';
import dotenv from 'dotenv';

dotenv.config();

async function initDatabase() {
  console.log('🚀 Initialisation de la base de données SEN RELAIS...\n');

  try {
    // Test de connexion
    await pool.query('SELECT NOW()');
    console.log('✅ Connexion à PostgreSQL réussie\n');

    // Lecture et exécution du schema
    console.log('📄 Création des tables...');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    await pool.query(schemaSql);
    console.log('✅ Tables créées avec succès\n');

    // Vérification si des données existent déjà
    const userCount = await pool.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCount.rows[0].count) > 0) {
      console.log('⚠️  Des données existent déjà. Seed ignoré.\n');
    } else {
      // Lecture et exécution du seed
      console.log('🌱 Insertion des données de test...');
      const seedPath = path.join(__dirname, 'seed.sql');
      const seedSql = fs.readFileSync(seedPath, 'utf-8');
      await pool.query(seedSql);
      console.log('✅ Données de test insérées\n');
    }

    // Affichage du résumé
    const tables = ['users', 'bookings', 'passengers', 'flight_segments', 'payments', 'tickets'];
    console.log('📊 Résumé de la base de données :');
    for (const table of tables) {
      const result = await pool.query(`SELECT COUNT(*) FROM ${table}`);
      console.log(`   • ${table.padEnd(18)} : ${result.rows[0].count} enregistrement(s)`);
    }

    console.log('\n🎉 Base de données initialisée avec succès !');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Erreur lors de l\'initialisation :');
    console.error(error instanceof Error ? error.message : error);
    
    if (error instanceof Error && error.message.includes('does not exist')) {
      console.log('\n💡 La base de données "sen_relais" n\'existe peut-être pas.');
      console.log('   Crée-la d\'abord avec pgAdmin ou la commande :');
      console.log('   CREATE DATABASE sen_relais;');
    }
    
    process.exit(1);
  }
}

initDatabase();