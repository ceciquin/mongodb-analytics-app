const database = require('../config/database');
const eventService = require('../services/eventService');

async function insertTestData() {
  console.log(' INSERTANDO DATOS DE PRUEBA');
  console.log('==============================\n');

  try {
    await database.connect();
    await eventService.init();

    // Datos de prueba
    const testEvents = [
      {
        idUsuario: 1001,
        modulo: "Ventas",
        accion: "crear_pedido",
        dispositivo: "Android",
        ip: "192.168.1.100",
        versionAPK: "1.1.3",
        status: "ok",
        metadata: { monto: 1500, items: 3 }
      },
      {
        idUsuario: 1002,
        modulo: "Soporte",
        accion: "crear_ticket",
        dispositivo: "iOS",
        ip: "192.168.1.101",
        versionAPK: "1.1.2",
        status: "ok",
        metadata: { categoria: "tecnico", urgencia: "media" }
      },
      {
        idUsuario: 1003,
        modulo: "Login",
        accion: "iniciar_sesion",
        dispositivo: "Web",
        ip: "192.168.1.102",
        versionAPK: "1.1.3",
        status: "error",
        errorDescripcion: "Credenciales inválidas",
        metadata: { navegador: "Chrome", os: "Windows" }
      },
      {
        idUsuario: 1001, // Mismo usuario, acción diferente
        modulo: "Ventas", 
        accion: "consultar_producto",
        dispositivo: "Android",
        ip: "192.168.1.100",
        versionAPK: "1.1.3",
        status: "ok",
        metadata: { producto: "Laptop", categoria: "Electrónicos" }
      }
    ];

    console.log(`Insertando ${testEvents.length} eventos de prueba...\n`);

    for (const eventData of testEvents) {
      const result = await eventService.insertEvent(eventData);
      if (result.success) {
        console.log(` ${result.duplicated ? 'Duplicado omitido' : 'Insertado'}: ${eventData.idUsuario} - ${eventData.modulo} - ${eventData.accion}`);
      } else {
        console.log(` Error: ${result.error}`);
      }
      await new Promise(resolve => setTimeout(resolve, 100)); // Pequeña pausa
    }

    console.log('\n🎉 Inserción de datos de prueba completada');

  } catch (error) {
    console.error(' Error insertando datos:', error.message);
  } finally {
    await database.disconnect();
  }
}

insertTestData();