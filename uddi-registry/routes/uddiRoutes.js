const express = require('express');
const UDDIController = require('../controllers/uddiController');

const router = express.Router();

// Business Entity Routes
router.post('/businesses', UDDIController.registerBusiness);
router.get('/businesses', UDDIController.getBusinesses);

// Business Service Routes
router.post('/services', UDDIController.registerService);
router.get('/services', UDDIController.getServices);
router.get('/services/search', UDDIController.searchServices);
router.get('/wsdl/:serviceKey', UDDIController.getWSDL);

module.exports = router;