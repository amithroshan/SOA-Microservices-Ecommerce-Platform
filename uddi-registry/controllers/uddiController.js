const { v4: uuidv4 } = require('uuid');
const BusinessEntity = require('../models/BusinessEntity');
const BusinessService = require('../models/BusinessService');

class UDDIController {
  // Business Entity Operations
  static async registerBusiness(req, res) {
    try {
      const businessData = {
        businessKey: uuidv4(),
        name: req.body.name,
        description: req.body.description,
        contactPerson: req.body.contactPerson,
        contactEmail: req.body.contactEmail,
        contactPhone: req.body.contactPhone
      };

      const businessId = await BusinessEntity.create(businessData);
      
      res.status(201).json({
        success: true,
        message: 'Business registered successfully',
        businessKey: businessData.businessKey,
        businessId
      });
    } catch (error) {
      console.error('Error registering business:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to register business',
        error: error.message
      });
    }
  }

  static async getBusinesses(req, res) {
    try {
      const businesses = await BusinessEntity.findAll();
      res.json({
        success: true,
        count: businesses.length,
        businesses
      });
    } catch (error) {
      console.error('Error fetching businesses:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch businesses',
        error: error.message
      });
    }
  }

  // Business Service Operations
  static async registerService(req, res) {
    try {
      const serviceData = {
        serviceKey: uuidv4(),
        businessId: req.body.businessId,
        serviceName: req.body.serviceName,
        description: req.body.description,
        serviceType: req.body.serviceType || 'SOAP',
        wsdlUrl: req.body.wsdlUrl,
        endpointUrl: req.body.endpointUrl
      };

      const serviceId = await BusinessService.create(serviceData);
      
      res.status(201).json({
        success: true,
        message: 'Service registered successfully',
        serviceKey: serviceData.serviceKey,
        serviceId
      });
    } catch (error) {
      console.error('Error registering service:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to register service',
        error: error.message
      });
    }
  }

  static async getServices(req, res) {
    try {
      const services = await BusinessService.findAll();
      res.json({
        success: true,
        count: services.length,
        services
      });
    } catch (error) {
      console.error('Error fetching services:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch services',
        error: error.message
      });
    }
  }

  static async searchServices(req, res) {
    try {
      const { name } = req.query;
      
      if (!name) {
        return res.status(400).json({
          success: false,
          message: 'Search name parameter is required'
        });
      }

      const services = await BusinessService.searchByName(name);
      
      res.json({
        success: true,
        searchTerm: name,
        count: services.length,
        services
      });
    } catch (error) {
      console.error('Error searching services:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to search services',
        error: error.message
      });
    }
  }

  static async getWSDL(req, res) {
    try {
      const { serviceKey } = req.params;
      const service = await BusinessService.findByKey(serviceKey);
      
      if (!service) {
        return res.status(404).json({
          success: false,
          message: 'Service not found'
        });
      }

      res.json({
        success: true,
        serviceKey,
        serviceName: service.service_name,
        wsdlUrl: service.wsdl_url,
        endpointUrl: service.endpoint_url,
        serviceType: service.service_type
      });
    } catch (error) {
      console.error('Error fetching WSDL:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch WSDL information',
        error: error.message
      });
    }
  }
}

module.exports = UDDIController;