const database = require('../config/database');
const Event = require('../models/Event');

class EventService {
  constructor() {
    this.collection = null;
  }

  async init() {
    this.collection = database.getCollection('events');
  }

  async insertEvent(eventData) {
    try {
      const event = new Event(eventData);
      event.validate();

      const result = await this.collection.insertOne(event.toJSON());
      
      console.log(` Evento insertado: ${result.insertedId}`);
      return {
        success: true,
        eventId: event.eventId,
        insertedId: result.insertedId
      };
    } catch (error) {
      if (error.code === 11000) {
        console.log('  Evento duplicado (idempotencia funcionando)');
        return {
          success: true,
          eventId: eventData.eventId,
          duplicated: true
        };
      }
      
      console.error(' Error insertando evento:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async insertMultipleEvents(eventsData) {
    const events = eventsData.map(data => new Event(data).toJSON());
    
    try {
      const result = await this.collection.insertMany(events, { 
        ordered: false, // Continúa aunque haya duplicados
        bypassDocumentValidation: false 
      });
      
      console.log(` ${result.insertedCount} eventos insertados en la colección 'events' durante la operación de inserción múltiple`);
      return {
        success: true,
        insertedCount: result.insertedCount
      };
    } catch (error) {
      if (error.writeErrors) {
        console.log(`  ${error.writeErrors.length} eventos duplicados omitidos`);
        console.log(` ${eventsData.length - error.writeErrors.length} eventos insertados`);
        return {
          success: true,
          insertedCount: eventsData.length - error.writeErrors.length,
          duplicates: error.writeErrors.length
        };
      }
      
      console.error(' Error insertando eventos:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getEventsByUser(userId, limit = 10) {
    return await this.collection
      .find({ idUsuario: userId })
      .sort({ ts: -1 })
      .limit(limit)
      .toArray();
  }

  async getEventsByDateRange(startDate, endDate, limit = 50) {
    return await this.collection
      .find({
        ts: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      })
      .sort({ ts: -1 })
      .limit(limit)
      .toArray();
  }
}

module.exports = new EventService();