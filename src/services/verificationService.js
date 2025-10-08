const database = require('../config/database');

class VerificationService {
  constructor() {
    this.db = null;
  }

  async init() {
    this.db = database.getDatabase();
  }

  async testConnection() {
    try {
      const result = await this.db.command({ ping: 1 });
      return {
        success: true,
        message: 'Conexión a MongoDB Atlas exitosa',
        details: result
      };
    } catch (error) {
      return {
        success: false,
        message: ' Error de conexión',
        error: error.message
      };
    }
  }

  async verifySchema() {
    try {
      const collections = await this.db.listCollections().toArray();
      const collectionNames = collections.map(c => c.name);
      
      console.log('Colecciones encontradas:', collectionNames);

      // Verificar colección events
      const eventsInfo = await this.db.collection('events');
      const eventsStats = await eventsInfo.stats();
      const eventsIndexes = await eventsInfo.indexes();

      console.log('\n🔍 Verificación de Schema Validation:');
      const collectionInfo = await this.db.getCollectionInfos({ name: 'events' });
      const hasValidator = collectionInfo[0]?.options?.validator;
      
      const schemaCheck = {
        hasSchemaValidation: !!hasValidator,
        collectionExists: collectionNames.includes('events'),
        documentCount: eventsStats.count,
        indexesCount: eventsIndexes.length,
        indexes: eventsIndexes.map(idx => ({
          name: idx.name,
          key: idx.key,
          unique: idx.unique || false,
          ttl: idx.expireAfterSeconds || false
        }))
      };

      return schemaCheck;
    } catch (error) {
      console.error('Error en verificación:', error);
      throw error;
    }
  }

  async checkTTLIndex() {
    try {
      const indexes = await this.db.collection('events').indexes();
      const ttlIndex = indexes.find(idx => idx.expireAfterSeconds);
      
      if (ttlIndex) {
        const days = ttlIndex.expireAfterSeconds / 86400;
        return {
          exists: true,
          expireAfterSeconds: ttlIndex.expireAfterSeconds,
          days: days,
          message: `TTL index configurado: ${days} días`
        };
      } else {
        return {
          exists: false,
          message: ' TTL index no encontrado'
        };
      }
    } catch (error) {
      return {
        exists: false,
        message: ` Error verificando TTL: ${error.message}`
      };
    }
  }

  async getDatabaseStats() {
    try {
      const stats = await this.db.stats();
      return {
        success: true,
        data: {
          db: stats.db,
          collections: stats.collections,
          objects: stats.objects,
          dataSize: `${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`,
          storageSize: `${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`,
          indexSize: `${(stats.indexSize / 1024 / 1024).toFixed(2)} MB`
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new VerificationService();