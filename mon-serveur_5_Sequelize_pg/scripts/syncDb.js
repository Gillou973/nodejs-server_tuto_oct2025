// scripts/syncDb.js
import { sequelize, syncDatabase } from '../models/index.js';
import { testConnection } from '../config/database.js';

const sync = async () => {
  console.log('🔄 Début de la synchronisation de la base de données...\n');

  // Test de connexion
  const connected = await testConnection();
  if (!connected) {
    process.exit(1);
  }

  try {
    // Synchronisation avec force: true (⚠️ DROP et recrée les tables)
    await syncDatabase({ force: true });

    console.log('\n📋 Tables créées:');
    const tables = await sequelize.getQueryInterface().showAllTables();
    tables.forEach(table => console.log(`  - ${table}`));

    console.log('\n✨ Synchronisation terminée avec succès!');
  } catch (error) {
    console.error('\n❌ Erreur:', error);
  } finally {
    await sequelize.close();
    console.log('\n🔌 Connexion fermée.');
  }
};

sync();
