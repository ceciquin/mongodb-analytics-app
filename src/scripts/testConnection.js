const database = require('../config/database');
const verificationService = require('../services/verificationService');

async function testConnection() {
  console.log('🧪 TEST DE CONEXIÓN A MONGODB ATLAS');
  console.log('=====================================\n');

  try {
    await database.connect();
    await verificationService.init();

    // Test básico de conexión
    const connectionTest = await verificationService.testConnection();
    console.log(connectionTest.message);

    // Stats de la base de datos
    const stats = await verificationService.getDatabaseStats();
    if (stats.success) {
      console.log('\n ESTADÍSTICAS DE LA BASE DE DATOS:');
      console.log('-------------------------------------');
      Object.entries(stats.data).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
      });
    }

  } catch (error) {
    console.error('Error en test de conexión:', error.message);
  } finally {
    await database.disconnect();
  }
}

testConnection();