const db = require('../config/database');

class BindingTemplate {
  static async create(bindingData) {
    const {
      bindingKey,
      serviceId,
      accessPoint,
      urlType
    } = bindingData;

    const query = `
      INSERT INTO binding_templates 
      (binding_key, service_id, access_point, url_type)
      VALUES (?, ?, ?, ?)
    `;

    const [result] = await db.execute(query, [
      bindingKey, serviceId, accessPoint, urlType
    ]);

    return result.insertId;
  }

  static async findByServiceId(serviceId) {
    const query = 'SELECT * FROM binding_templates WHERE service_id = ?';
    const [rows] = await db.execute(query, [serviceId]);
    return rows;
  }

  static async findByKey(bindingKey) {
    const query = 'SELECT * FROM binding_templates WHERE binding_key = ?';
    const [rows] = await db.execute(query, [bindingKey]);
    return rows[0];
  }
}

module.exports = BindingTemplate;