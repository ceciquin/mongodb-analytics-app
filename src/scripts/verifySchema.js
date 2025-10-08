const database = require('../config/database');
const verificationService = require('../services/verificationService');

async function verifySchema() {
  console.log(' VERIFICACIÓN DE ESQUEMA E ÍNDICES');
  console.log('=====================================\n');

  try {
    await database.connect();
    await verificationService.init();

    // Verificar schema
    const schemaCheck = await verificationService.verifySchema();
    
    console.log(' RESULTADOS DE VERIFICACIÓN:');
    console.log('-------------------------------');
    console.log(`Schema Validation: ${schemaCheck.hasSchemaValidation ? 'ACTIVO' : 'INACTIVO'}`);
    console.log(`Documentos en events: ${schemaCheck.documentCount}`);
    console.log(`Número de índices: ${schemaCheck.indexesCount}`);
    
    console.log('\n ÍNDICES CONFIGURADOS:');
    schemaCheck.indexes.forEach((idx, i) => {
      console.log(`   ${i + 1}. ${idx.name}: ${JSON.stringify(idx.key)}`);
      if (idx.unique) console.log('      → UNIQUE');
      if (idx.ttl) console.log(`      → TTL: ${idx.ttl} segundos`);
    });

    // Verificar TTL específico
    const ttlCheck = await verificationService.checkTTLIndex();
    console.log(`\n${ttlCheck.message}`);

  } catch (error) {
    console.error(' Error en verificación:', error.message);
  } finally {
    await database.disconnect();
  }
}

verifySchema();