const express = require('express');
const OrderController = require('../controllers/orderController');
const auth = require('../middleware/auth');

const router = express.Router();

// Public routes (for testing - remove auth middleware for simplicity)
router.get('/', OrderController.getAllOrders);
router.get('/:id', OrderController.getOrderById);
router.post('/', OrderController.createOrder);
router.put('/:id/status', OrderController.updateOrderStatus);
router.delete('/:id', OrderController.deleteOrder);

// Customer-specific routes
router.get('/customer/:customerId', OrderController.getOrdersByCustomer);

module.exports = router;