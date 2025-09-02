const db = require('../config/database');

class BusinessEntity {
  static async create(businessData) {
    const {
      businessKey,
      name,
      description,
      contactPerson,
      contactEmail,
      contactPhone
    } = businessData;

    const query = `
      INSERT INTO business_entities 
      (business_key, name, description, contact_person, contact_email, contact_phone)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(query, [
      businessKey, name, description, contactPerson, contactEmail, contactPhone
    ]);

    return result.insertId;
  }

  static async findAll() {
    const query = 'SELECT * FROM business_entities ORDER BY created_at DESC';
    const [rows] = await db.execute(query);
    return rows;
  }

  static async findByKey(businessKey) {
    const query = 'SELECT * FROM business_entities WHERE business_key = ?';
    const [rows] = await db.execute(query, [businessKey]);
    return rows[0];
  }

  static async findById(id) {
    const query = 'SELECT * FROM business_entities WHERE id = ?';
    const [rows] = await db.execute(query, [id]);
    return rows[0];
  }
}

module.exports = BusinessEntity;