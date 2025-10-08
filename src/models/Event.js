const { generateEventId } = require('../utils/eventIdGenerator');

class Event {
  constructor(data) {
    this.eventId = data.eventId || generateEventId(data);
    this.idUsuario = data.idUsuario;
    this.ts = data.ts || new Date();
    this.modulo = data.modulo;
    this.accion = data.accion;
    this.dispositivo = data.dispositivo || 'Web';
    this.ip = data.ip || '127.0.0.1';
    this.versionAPK = data.versionAPK || '1.0.0';
    this.status = data.status || 'ok';
    this.errorDescripcion = data.errorDescripcion || null;
    this.metadata = data.metadata || {};
  }

  validate() {
    const required = ['idUsuario', 'modulo', 'accion'];
    const missing = required.filter(field => !this[field]);
    
    if (missing.length > 0) {
      throw new Error(`Campos requeridos faltantes: ${missing.join(', ')}`);
    }

    if (this.status && !['ok', 'error'].includes(this.status)) {
      throw new Error('Status debe ser "ok" o "error"');
    }

    return true;
  }

  toJSON() {
    return {
      eventId: this.eventId,
      idUsuario: this.idUsuario,
      ts: this.ts,
      modulo: this.modulo,
      accion: this.accion,
      dispositivo: this.dispositivo,
      ip: this.ip,
      versionAPK: this.versionAPK,
      status: this.status,
      errorDescripcion: this.errorDescripcion,
      metadata: this.metadata
    };
  }
}

module.exports = Event;