const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');

dotenv.config();

async function createCollection() {
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db(); // Use the default database from the connection string
    const collectionName = 'events';

    // Define the schema validation
    const validationSchema = {
      validator: {
        $jsonSchema: {
          bsonType: 'object',
          required: ['idUsuario', 'fecha_hora', 'modulo', 'accion', 'dispositivo', 'ip', 'versionAPK', 'status'],
          properties: {
            idUsuario: {
              bsonType: 'int',
              description: 'Must be an integer and is required',
            },
            fecha_hora: {
              bsonType: 'date',
              description: 'Must be a valid date and is required',
            },
            modulo: {
              bsonType: 'string',
              description: 'Must be a string and is required',
            },
            accion: {
              bsonType: 'string',
              description: 'Must be a string and is required',
            },
            dispositivo: {
              bsonType: 'string',
              description: 'Must be a string and is required',
            },
            ip: {
              bsonType: 'string',
              pattern: '^(\\d{1,3}\\.){3}\\d{1,3}$',
              description: 'Must be a valid IPv4 address and is required',
            },
            versionAPK: {
              bsonType: 'string',
              description: 'Must be a string and is required',
            },
            status: {
              enum: ['ok', 'error'],
              description: 'Must be either "ok" or "error" and is required',
            },
            errorDescripcion: {
              bsonType: ['string', 'null'],
              description: 'Must be a string or null',
            },
            metadata: {
              bsonType: 'object',
              description: 'Must be an object and is required',
            },
          },
        },
      },
    };

    // Create the collection with validation
    const collections = await db.listCollections({ name: collectionName }).toArray();
    if (collections.length > 0) {
      console.log(`Collection "${collectionName}" already exists. Skipping creation.`);
    } else {
      await db.createCollection(collectionName, validationSchema);
      console.log(`✅ Collection "${collectionName}" created with validation rules.`);
    }
  } catch (error) {
    console.error('❌ Error creating collection:', error.message);
  } finally {
    await client.close();
    console.log('🔌 MongoDB connection closed');
  }
}

createCollection();