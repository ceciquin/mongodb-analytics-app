const { MongoClient } = require('mongodb');
require('dotenv').config();

class Database {
  constructor() {
    this.client = null;
    this.db = null;
    this.uri = process.env.MONGODB_URI;
    this.dbName = process.env.DB_NAME || 'analytics_platform';
  }

  async connect() {
    try {
      this.client = new MongoClient(this.uri, {
        // Opciones de conexión optimizadas para Atlas
        maxPoolSize: 10,
        minPoolSize: 1,
        maxIdleTimeMS: 30000,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      await this.client.connect();
      this.db = this.client.db(this.dbName);
      
      console.log('Conectado a MongoDB Atlas');
      console.log(`Base de datos: ${this.dbName}`);
      
      return this.db;
    } catch (error) {
      console.error('Error conectando a MongoDB:', error.message);
      throw error;
    }
  }

  async disconnect() {
    if (this.client) {
      await this.client.close();
      console.log('🔌 Desconectado de MongoDB');
    }
  }

  getDatabase() {
    if (!this.db) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.db;
  }

  getCollection(collectionName) {
    return this.getDatabase().collection(collectionName);
  }
}

module.exports = new Database();