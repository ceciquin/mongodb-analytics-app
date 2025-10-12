const database = require('../config/database');
const eventService = require('../services/eventService');

async function insertTestData() {
  console.log(' INSERTANDO 500 REGISTROS DE PRUEBA');
  console.log('=====================================\n');

  try {
    await database.connect();
    await eventService.init();

    // Arrays expandidos para datos realistas
    const users = Array.from({length: 50}, (_, i) => 1000 + i); // 50 usuarios diferentes
    const modules = ["Login", "Ventas", "Soporte", "Reportes", "Inventario", "Clientes", "Configuración", "Dashboard", "Pagos", "Notificaciones"];
    const actions = [
      "iniciar_sesion", "cerrar_sesion", "crear_pedido", "consultar_producto", 
      "actualizar_stock", "generar_reporte", "crear_ticket", "responder_ticket",
      "actualizar_perfil", "cambiar_contraseña", "exportar_datos", "filtrar_busqueda",
      "subir_archivo", "descargar_reporte", "aprobar_pedido", "rechazar_pedido"
    ];
    const devices = ["Android", "iOS", "Web", "Desktop Windows", "Desktop Mac", "Tablet Android", "Tablet iOS"];
    const versions = ["1.0.0", "1.1.0", "1.1.1", "1.1.2", "1.1.3", "1.2.0", "2.0.0"];
    const statuses = ["ok", "error"];
    const errorDescriptions = [
      "Credenciales inválidas", 
      "Timeout de conexión", 
      "Permisos insuficientes", 
      "Recurso no encontrado",
      "Error de validación",
      "Servicio no disponible",
      "Límite de intentos excedido",
      "Error de base de datos",
      "Formato inválido",
      "Sesión expirada"
    ];

    // Función para generar IP realista
    function generateIP() {
      const segments = [
        `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        `172.16.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
      ];
      return segments[Math.floor(Math.random() * segments.length)];
    }

    // Función para generar fecha en los últimos 6 meses
    function randomDate() {
      const now = new Date();
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(now.getMonth() - 6);
      
      // Distribuir más eventos en los últimos 30 días (70% de los datos)
      const isRecent = Math.random() < 0.7;
      const startDate = isRecent ? new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) : sixMonthsAgo;
      
      return new Date(startDate.getTime() + Math.random() * (now.getTime() - startDate.getTime()));
    }

    // Función para generar metadata según módulo y acción
    function generateMetadata(modulo, accion) {
      const baseMetadata = {
        timestamp: new Date().toISOString(),
        session_id: `session_${Math.random().toString(36).substr(2, 9)}`
      };

      switch(modulo) {
        case "Login":
          return {
            ...baseMetadata,
            navegador: ["Chrome", "Firefox", "Safari", "Edge"][Math.floor(Math.random() * 4)],
            os: ["Windows", "macOS", "Android", "iOS"][Math.floor(Math.random() * 4)],
            intento: Math.floor(Math.random() * 5) + 1
          };
        
        case "Ventas":
          return {
            ...baseMetadata,
            monto: Math.floor(Math.random() * 5000) + 100,
            items: Math.floor(Math.random() * 10) + 1,
            moneda: "USD",
            cliente_id: `CLI${Math.floor(Math.random() * 1000)}`
          };
        
        case "Soporte":
          return {
            ...baseMetadata,
            categoria: ["técnico", "facturación", "funcionalidad", "otros"][Math.floor(Math.random() * 4)],
            urgencia: ["baja", "media", "alta", "crítica"][Math.floor(Math.random() * 4)],
            tiempo_respuesta: Math.floor(Math.random() * 120) + 5
          };
        
        case "Reportes":
          return {
            ...baseMetadata,
            tipo_reporte: ["ventas", "inventario", "clientes", "financiero"][Math.floor(Math.random() * 4)],
            formato: ["PDF", "Excel", "CSV", "Pantalla"][Math.floor(Math.random() * 4)],
            filas: Math.floor(Math.random() * 1000) + 10
          };
        
        default:
          return baseMetadata;
      }
    }

    // Generar 500 eventos
    const testEvents = [];
    for (let i = 0; i < 500; i++) {
      const modulo = modules[Math.floor(Math.random() * modules.length)];
      const accion = actions[Math.floor(Math.random() * actions.length)];
      const status = Math.random() > 0.85 ? "error" : "ok"; // 15% de errores
      
      const event = {
        idUsuario: users[Math.floor(Math.random() * users.length)],
        fecha_hora: randomDate(), // Agregar campo de fecha/hora para Grafana
        modulo: modulo,
        accion: accion,
        dispositivo: devices[Math.floor(Math.random() * devices.length)],
        ip: generateIP(),
        versionAPK: versions[Math.floor(Math.random() * versions.length)],
        status: status,
        errorDescripcion: status === "error" ? errorDescriptions[Math.floor(Math.random() * errorDescriptions.length)] : null,
        metadata: generateMetadata(modulo, accion)
      };
      testEvents.push(event);
    }

    console.log(`Generando ${testEvents.length} eventos de prueba...\n`);

    let inserted = 0;
    let errors = 0;

    for (const eventData of testEvents) {
      try {
        const result = await eventService.insertEvent(eventData);
        if (result.success) {
          inserted++;
          if (inserted % 50 === 0) {
            console.log(` ✅ ${inserted} eventos insertados...`);
          }
        } else {
          errors++;
          console.log(` ❌ Error en evento ${inserted + errors + 1}: ${result.error}`);
        }
      } catch (error) {
        errors++;
        console.log(` ❌ Error insertando evento: ${error.message}`);
      }
      
      // Pequeña pausa para no saturar la base de datos
      await new Promise(resolve => setTimeout(resolve, 10));
    }

    console.log('\n🎉 INSERCIÓN COMPLETADA');
    console.log('======================');
    console.log(`✅ Eventos insertados: ${inserted}`);
    console.log(`❌ Errores: ${errors}`);
    console.log(`📊 Total procesado: ${inserted + errors}`);

    // Estadísticas básicas
    const userCount = new Set(testEvents.map(e => e.idUsuario)).size;
    console.log(`👥 Usuarios únicos: ${userCount}`);
    console.log(`📱 Módulos utilizados: ${modules.length}`);
    console.log(`⚡ Acciones registradas: ${actions.length}`);

  } catch (error) {
    console.error(' 💥 Error crítico insertando datos:', error.message);
  } finally {
    await database.disconnect();
    console.log('\n🔌 Conexión cerrada');
  }
}

// Ejecutar si es el archivo principal
if (require.main === module) {
  insertTestData();
}

module.exports = insertTestData;