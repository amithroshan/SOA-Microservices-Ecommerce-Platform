const express = require('express');
const PaymentController = require('../controllers/paymentController');

const router = express.Router();

// Payment routes
router.post('/', PaymentController.processPayment);
router.get('/', PaymentController.getAllPayments);
router.get('/:id', PaymentController.getPaymentById);
router.get('/order/:orderId', PaymentController.getPaymentsByOrder);
router.get('/customer/:customerId', PaymentController.getPaymentsByCustomer);
router.get('/transaction/:transactionId', PaymentController.getPaymentByTransaction);
router.post('/:id/refund', PaymentController.refundPayment);

module.exports = router;