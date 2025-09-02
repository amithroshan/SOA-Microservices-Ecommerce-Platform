const Payment = require('../models/Payment');
const PaymentProcessor = require('../services/paymentProcessor');
const Joi = require('joi');

// Validation schemas
const createPaymentSchema = Joi.object({
    orderId: Joi.number().integer().required(),
    customerId: Joi.number().integer().required(),
    amount: Joi.number().positive().required(),
    currency: Joi.string().length(3).default('USD'),
    paymentMethod: Joi.string().valid('credit_card', 'debit_card', 'paypal', 'bank_transfer').required(),
    cardDetails: Joi.object({
        cardNumber: Joi.string().required(),
        expiryMonth: Joi.number().integer().min(1).max(12).required(),
        expiryYear: Joi.number().integer().min(2024).required(),
        cvv: Joi.string().length(3).required(),
        holderName: Joi.string().required()
    }).when('paymentMethod', {
        is: Joi.string().valid('credit_card', 'debit_card'),
        then: Joi.required(),
        otherwise: Joi.optional()
    })
});

class PaymentController {
    // Process payment
    static async processPayment(req, res) {
        try {
            // Validate request body
            const { error, value } = createPaymentSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    error: 'Validation failed',
                    details: error.details[0].message
                });
            }

            // Process payment through payment gateway
            const gatewayResponse = await PaymentProcessor.processPayment(value);

            // Create payment record
            const paymentData = {
                orderId: value.orderId,
                customerId: value.customerId,
                amount: value.amount,
                currency: value.currency,
                paymentMethod: value.paymentMethod,
                status: gatewayResponse.success ? 'completed' : 'failed',
                gatewayResponse: gatewayResponse
            };

            const payment = await Payment.create(paymentData);

            res.status(201).json({
                message: gatewayResponse.success ? 'Payment processed successfully' : 'Payment failed',
                payment: payment,
                success: gatewayResponse.success
            });

        } catch (error) {
            console.error('Process payment error:', error);
            res.status(500).json({
                error: 'Failed to process payment',
                message: error.message
            });
        }
    }

    // Get payment by ID
    static async getPaymentById(req, res) {
        try {
            const paymentId = parseInt(req.params.id);
            
            if (isNaN(paymentId)) {
                return res.status(400).json({ error: 'Invalid payment ID' });
            }

            const payment = await Payment.findById(paymentId);

            if (!payment) {
                return res.status(404).json({ error: 'Payment not found' });
            }

            res.json({
                message: 'Payment retrieved successfully',
                payment: payment
            });

        } catch (error) {
            console.error('Get payment error:', error);
            res.status(500).json({
                error: 'Failed to retrieve payment',
                message: error.message
            });
        }
    }

    // Get payments by order ID
    static async getPaymentsByOrder(req, res) {
        try {
            const orderId = parseInt(req.params.orderId);
            
            if (isNaN(orderId)) {
                return res.status(400).json({ error: 'Invalid order ID' });
            }

            const payments = await Payment.findByOrderId(orderId);

            res.json({
                message: 'Order payments retrieved successfully',
                payments: payments,
                orderId: orderId
            });

        } catch (error) {
            console.error('Get order payments error:', error);
            res.status(500).json({
                error: 'Failed to retrieve order payments',
                message: error.message
            });
        }
    }

    // Get payments by customer ID
    static async getPaymentsByCustomer(req, res) {
        try {
            const customerId = parseInt(req.params.customerId);
            
            if (isNaN(customerId)) {
                return res.status(400).json({ error: 'Invalid customer ID' });
            }

            const payments = await Payment.findByCustomerId(customerId);

            res.json({
                message: 'Customer payments retrieved successfully',
                payments: payments,
                customerId: customerId
            });

        } catch (error) {
            console.error('Get customer payments error:', error);
            res.status(500).json({
                error: 'Failed to retrieve customer payments',
                message: error.message
            });
        }
    }

    // Get payment by transaction ID
    static async getPaymentByTransaction(req, res) {
        try {
            const transactionId = req.params.transactionId;

            const payment = await Payment.findByTransactionId(transactionId);

            if (!payment) {
                return res.status(404).json({ error: 'Payment not found' });
            }

            res.json({
                message: 'Payment retrieved successfully',
                payment: payment
            });

        } catch (error) {
            console.error('Get payment by transaction error:', error);
            res.status(500).json({
                error: 'Failed to retrieve payment',
                message: error.message
            });
        }
    }

    // Refund payment
    static async refundPayment(req, res) {
        try {
            const paymentId = parseInt(req.params.id);
            
            if (isNaN(paymentId)) {
                return res.status(400).json({ error: 'Invalid payment ID' });
            }

            const payment = await Payment.findById(paymentId);

            if (!payment) {
                return res.status(404).json({ error: 'Payment not found' });
            }

            if (payment.status !== 'completed') {
                return res.status(400).json({ 
                    error: 'Cannot refund payment',
                    message: 'Only completed payments can be refunded'
                });
            }

            // Process refund through payment gateway
            const refundResponse = await PaymentProcessor.processRefund(payment);

            // Update payment status
            await Payment.updateStatus(paymentId, 'refunded', refundResponse);

            const updatedPayment = await Payment.findById(paymentId);

            res.json({
                message: refundResponse.success ? 'Refund processed successfully' : 'Refund failed',
                payment: updatedPayment,
                success: refundResponse.success
            });

        } catch (error) {
            console.error('Refund payment error:', error);
            res.status(500).json({
                error: 'Failed to process refund',
                message: error.message
            });
        }
    }

    // Get all payments (admin)
    static async getAllPayments(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 50;
            const offset = parseInt(req.query.offset) || 0;

            const payments = await Payment.findAll(limit, offset);

            res.json({
                message: 'Payments retrieved successfully',
                payments: payments,
                pagination: {
                    limit: limit,
                    offset: offset,
                    count: payments.length
                }
            });

        } catch (error) {
            console.error('Get all payments error:', error);
            res.status(500).json({
                error: 'Failed to retrieve payments',
                message: error.message
            });
        }
    }
}

module.exports = PaymentController;