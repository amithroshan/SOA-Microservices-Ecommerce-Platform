const db = require('../config/database');

class BusinessService {
  static async create(serviceData) {
    const {
      serviceKey,
      businessId,
      serviceName,
      description,
      serviceType,
      wsdlUrl,
      endpointUrl
    } = serviceData;

    const query = `
      INSERT INTO business_services 
      (service_key, business_id, service_name, description, service_type, wsdl_url, endpoint_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(query, [
      serviceKey, businessId, serviceName, description, serviceType, wsdlUrl, endpointUrl
    ]);

    return result.insertId;
  }

  static async findAll() {
    const query = `
      SELECT bs.*, be.name as business_name 
      FROM business_services bs
      LEFT JOIN business_entities be ON bs.business_id = be.id
      ORDER BY bs.created_at DESC
    `;
    const [rows] = await db.execute(query);
    return rows;
  }

  static async findByKey(serviceKey) {
    const query = `
      SELECT bs.*, be.name as business_name 
      FROM business_services bs
      LEFT JOIN business_entities be ON bs.business_id = be.id
      WHERE bs.service_key = ?
    `;
    const [rows] = await db.execute(query, [serviceKey]);
    return rows[0];
  }

  static async searchByName(searchTerm) {
    const query = `
      SELECT bs.*, be.name as business_name 
      FROM business_services bs
      LEFT JOIN business_entities be ON bs.business_id = be.id
      WHERE bs.service_name LIKE ? OR bs.description LIKE ?
      ORDER BY bs.created_at DESC
    `;
    const searchPattern = `%${searchTerm}%`;
    const [rows] = await db.execute(query, [searchPattern, searchPattern]);
    return rows;
  }

  static async findByBusinessId(businessId) {
    const query = 'SELECT * FROM business_services WHERE business_id = ?';
    const [rows] = await db.execute(query, [businessId]);
    return rows;
  }
}

module.exports = BusinessService;