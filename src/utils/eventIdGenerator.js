const crypto = require('crypto');

function generateEventId(eventData) {
  const { idUsuario, ts, modulo, accion, dispositivo, ip } = eventData;
  const dataString = `${idUsuario}|${ts}|${modulo}|${accion}|${dispositivo}|${ip}`;
  return crypto.createHash('md5').update(dataString).digest('hex');
}

module.exports = { generateEventId };