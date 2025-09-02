const Order = require('../models/order');
const Joi = require('joi');

// Validation schemas
const createOrderSchema = Joi.object({
    customerId: Joi.number().integer().required(),
    customerName: Joi.string().min(2).max(100).required(),
    customerEmail: Joi.string().email().required(),
    shippingAddress: Joi.string().min(10).max(500).required(),
    items: Joi.array().items(
        Joi.object({
            bookId: Joi.number().integer().required(),
            isbn: Joi.string().required(),
            title: Joi.string().required(),
            quantity: Joi.number().integer().min(1).required(),
            unitPrice: Joi.number().positive().required()
        })
    ).min(1).required()
});

const updateStatusSchema = Joi.object({
    status: Joi.string().valid('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled').required()
});

class OrderController {
    // Create new order
    static async createOrder(req, res) {
        try {
            // Validate request body
            const { error, value } = createOrderSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    error: 'Validation failed',
                    details: error.details[0].message
                });
            }

            // Calculate total amount
            let totalAmount = 0;
            const processedItems = value.items.map(item => {
                const totalPrice = item.quantity * item.unitPrice;
                totalAmount += totalPrice;
                return {
                    ...item,
                    totalPrice: totalPrice
                };
            });

            // Create order object
            const orderData = {
                ...value,
                items: processedItems,
                totalAmount: totalAmount,
                status: 'pending'
            };

            const newOrder = await Order.create(orderData);

            res.status(201).json({
                message: 'Order created successfully',
                order: newOrder
            });

        } catch (error) {
            console.error('Create order error:', error);
            res.status(500).json({
                error: 'Failed to create order',
                message: error.message
            });
        }
    }

    // Get order by ID
    static async getOrderById(req, res) {
        try {
            const orderId = parseInt(req.params.id);
            
            if (isNaN(orderId)) {
                return res.status(400).json({ error: 'Invalid order ID' });
            }

            const order = await Order.findById(orderId);

            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }

            res.json({
                message: 'Order retrieved successfully',
                order: order
            });

        } catch (error) {
            console.error('Get order error:', error);
            res.status(500).json({
                error: 'Failed to retrieve order',
                message: error.message
            });
        }
    }

    // Get all orders
    static async getAllOrders(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 50;
            const offset = parseInt(req.query.offset) || 0;

            const orders = await Order.findAll(limit, offset);

            res.json({
                message: 'Orders retrieved successfully',
                orders: orders,
                pagination: {
                    limit: limit,
                    offset: offset,
                    count: orders.length
                }
            });

        } catch (error) {
            console.error('Get all orders error:', error);
            res.status(500).json({
                error: 'Failed to retrieve orders',
                message: error.message
            });
        }
    }

    // Get orders by customer ID
    static async getOrdersByCustomer(req, res) {
        try {
            const customerId = parseInt(req.params.customerId);
            
            if (isNaN(customerId)) {
                return res.status(400).json({ error: 'Invalid customer ID' });
            }

            const orders = await Order.findByCustomerId(customerId);

            res.json({
                message: 'Customer orders retrieved successfully',
                orders: orders,
                customerId: customerId
            });

        } catch (error) {
            console.error('Get customer orders error:', error);
            res.status(500).json({
                error: 'Failed to retrieve customer orders',
                message: error.message
            });
        }
    }

    // Update order status
    static async updateOrderStatus(req, res) {
        try {
            const orderId = parseInt(req.params.id);
            
            if (isNaN(orderId)) {
                return res.status(400).json({ error: 'Invalid order ID' });
            }

            // Validate request body
            const { error, value } = updateStatusSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    error: 'Validation failed',
                    details: error.details[0].message
                });
            }

            const updated = await Order.updateStatus(orderId, value.status);

            if (!updated) {
                return res.status(404).json({ error: 'Order not found' });
            }

            const updatedOrder = await Order.findById(orderId);

            res.json({
                message: 'Order status updated successfully',
                order: updatedOrder
            });

        } catch (error) {
            console.error('Update order status error:', error);
            res.status(500).json({
                error: 'Failed to update order status',
                message: error.message
            });
        }
    }

    // Delete order
    static async deleteOrder(req, res) {
        try {
            const orderId = parseInt(req.params.id);
            
            if (isNaN(orderId)) {
                return res.status(400).json({ error: 'Invalid order ID' });
            }

            const deleted = await Order.delete(orderId);

            if (!deleted) {
                return res.status(404).json({ error: 'Order not found' });
            }

            res.json({
                message: 'Order deleted successfully',
                orderId: orderId
            });

        } catch (error) {
            console.error('Delete order error:', error);
            res.status(500).json({
                error: 'Failed to delete order',
                message: error.message
            });
        }
    }
}

module.exports = OrderController;