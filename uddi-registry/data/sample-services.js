const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'uddi_registry',
  port: process.env.DB_PORT || 3306
};

async function initializeServices() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to UDDI Registry database');

    // Insert GlobalBooks business entity
    const businessQuery = `
      INSERT IGNORE INTO business_entities 
      (business_key, name, description, contact_person, contact_email, contact_phone)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const businessData = [
      'globalbooks-inc-001',
      'GlobalBooks Inc',
      'Global e-commerce platform for book sales',
      'John Smith',
      'admin@globalbooks.com',
      '+1-555-0123'
    ];

    await connection.execute(businessQuery, businessData);
    console.log('✅ Business entity registered');

    // Get business ID
    const [businessRows] = await connection.execute(
      'SELECT id FROM business_entities WHERE business_key = ?',
      ['globalbooks-inc-001']
    );
    const businessId = businessRows[0].id;

    // Insert services
    const serviceQuery = `
      INSERT IGNORE INTO business_services 
      (service_key, business_id, service_name, description, service_type, wsdl_url, endpoint_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const services = [
      [
        'catalog-service-001',
        businessId,
        'CatalogService',
        'Book catalog management with inventory and pricing',
        'SOAP',
        'http://localhost:8080/catalog-service/catalog?wsdl',
        'http://localhost:8080/catalog-service/catalog'
      ],
      [
        'orders-service-001',
        businessId,
        'OrdersService',
        'Order management and processing',
        'REST',
        null,
        'http://localhost:3001/api/orders'
      ],
      [
        'payments-service-001',
        businessId,
        'PaymentsService',
        'Payment processing and transaction management',
        'REST',
        null,
        'http://localhost:3002/api/payments'
      ],
      [
        'shipping-service-001',
        businessId,
        'ShippingService',
        'Shipping and delivery management',
        'REST',
        null,
        'http://localhost:3003/api/shipments'
      ]
    ];

    for (const service of services) {
      await connection.execute(serviceQuery, service);
    }

    console.log('✅ All services registered successfully');
    console.log('\n📋 Registered Services:');
    console.log('- CatalogService (SOAP): http://localhost:8080/catalog-service/catalog');
    console.log('- OrdersService (REST): http://localhost:3001/api/orders');
    console.log('- PaymentsService (REST): http://localhost:3002/api/payments');
    console.log('- ShippingService (REST): http://localhost:3003/api/shipments');

  } catch (error) {
    console.error('❌ Error initializing services:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run if called directly
if (require.main === module) {
  initializeServices();
}

module.exports = { initializeServices };