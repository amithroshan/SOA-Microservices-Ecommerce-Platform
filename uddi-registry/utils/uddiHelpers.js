// UDDI Helper Functions
const { v4: uuidv4 } = require('uuid');

class UDDIHelpers {
  static generateBusinessKey() {
    return `business-${uuidv4()}`;
  }

  static generateServiceKey() {
    return `service-${uuidv4()}`;
  }

  static generateBindingKey() {
    return `binding-${uuidv4()}`;
  }

  static validateURL(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  static formatServiceEntry(service) {
    return {
      serviceKey: service.service_key,
      businessKey: service.business_key,
      serviceName: service.name,
      description: service.description,
      categories: JSON.parse(service.category_bag || '[]'),
      endpoint: service.access_point,
      type: service.binding_type,
      lastUpdated: service.updated_at
    };
  }
}

module.exports = UDDIHelpers;