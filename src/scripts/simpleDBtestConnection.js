const { MongoClient } = require('mongodb');

const uri = 'mongodb+srv://cecidos2_db_user:password@cluster0.a4u7c75.mongodb.net/analytics_platform';

async function test() {
  try {
    const client = new MongoClient(uri);
    await client.connect();
    console.log('✅ MongoDB connection successful!');
    
    const db = client.db('analytics_platform');
    const collections = await db.listCollections().toArray();
    console.log('📁 Collections:', collections.map(c => c.name));
    
    await client.close();
  } catch (error) {
    console.log('❌ Connection failed:', error.message);
  }
}

test();