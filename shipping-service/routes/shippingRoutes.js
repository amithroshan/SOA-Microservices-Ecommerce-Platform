const express = require('express');
const ShippingController = require('../controllers/shippingController');

const router = express.Router();

// Shipping routes
router.post('/', ShippingController.createShipment);
router.get('/', ShippingController.getAllShipments);
router.get('/quote', ShippingController.getShippingQuote);
router.get('/:id', ShippingController.getShipmentById);
router.get('/track/:trackingNumber', ShippingController.trackShipment);
router.get('/order/:orderId', ShippingController.getShipmentsByOrder);
router.get('/customer/:customerId', ShippingController.getShipmentsByCustomer);
router.put('/:id/status', ShippingController.updateShipmentStatus);

module.exports = router;