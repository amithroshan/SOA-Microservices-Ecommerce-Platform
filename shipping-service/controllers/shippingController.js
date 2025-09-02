const Shipment = require('../models/Shipment');
const ShippingProvider = require('../services/shippingProvider');
const Joi = require('joi');

// Validation schemas
const createShipmentSchema = Joi.object({
    orderId: Joi.number().integer().required(),
    customerId: Joi.number().integer().required(),
    carrier: Joi.string().valid('fedex', 'ups', 'dhl', 'usps').required(),
    shippingMethod: Joi.string().valid('standard', 'express', 'overnight', 'same_day').required(),
    fromAddress: Joi.string().min(10).max(500).required(),
    toAddress: Joi.string().min(10).max(500).required(),
    weight: Joi.number().positive().required(),
    dimensions: Joi.string().required() // Format: "LxWxH"
});

const updateStatusSchema = Joi.object({
    status: Joi.string().valid('pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'returned', 'cancelled').required()
});

class ShippingController {
    // Create new shipment
    static async createShipment(req, res) {
        try {
            // Validate request body
            const { error, value } = createShipmentSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    error: 'Validation failed',
                    details: error.details[0].message
                });
            }

            // Calculate shipping cost
            const shippingCost = await Shipment.calculateShippingCost(
                value.weight, 
                value.dimensions, 
                value.shippingMethod,
                'warehouse_zip', 
                'customer_zip'
            );

            // Process shipment through carrier
            const carrierResponse = await ShippingProvider.createShipment(value);

            // Calculate estimated delivery
            const estimatedDelivery = ShippingProvider.calculateEstimatedDelivery(value.shippingMethod);

            // Create shipment record
            const shipmentData = {
                ...value,
                status: 'pending',
                shippingCost: shippingCost,
                estimatedDelivery: estimatedDelivery,
                carrierResponse: carrierResponse
            };

            const newShipment = await Shipment.create(shipmentData);

            res.status(201).json({
                message: 'Shipment created successfully',
                shipment: newShipment
            });

        } catch (error) {
            console.error('Create shipment error:', error);
            res.status(500).json({
                error: 'Failed to create shipment',
                message: error.message
            });
        }
    }

    // Get shipment by ID
    static async getShipmentById(req, res) {
        try {
            const shipmentId = parseInt(req.params.id);
            
            if (isNaN(shipmentId)) {
                return res.status(400).json({ error: 'Invalid shipment ID' });
            }

            const shipment = await Shipment.findById(shipmentId);

            if (!shipment) {
                return res.status(404).json({ error: 'Shipment not found' });
            }

            res.json({
                message: 'Shipment retrieved successfully',
                shipment: shipment
            });

        } catch (error) {
            console.error('Get shipment error:', error);
            res.status(500).json({
                error: 'Failed to retrieve shipment',
                message: error.message
            });
        }
    }

    // Track shipment by tracking number
    static async trackShipment(req, res) {
        try {
            const trackingNumber = req.params.trackingNumber;

            const shipment = await Shipment.findByTrackingNumber(trackingNumber);

            if (!shipment) {
                return res.status(404).json({ error: 'Shipment not found' });
            }

            // Get latest tracking info from carrier
            const trackingInfo = await ShippingProvider.getTrackingInfo(trackingNumber, shipment.carrier);

            res.json({
                message: 'Tracking information retrieved successfully',
                shipment: shipment,
                trackingInfo: trackingInfo
            });

        } catch (error) {
            console.error('Track shipment error:', error);
            res.status(500).json({
                error: 'Failed to track shipment',
                message: error.message
            });
        }
    }

    // Get shipments by order ID
    static async getShipmentsByOrder(req, res) {
        try {
            const orderId = parseInt(req.params.orderId);
            
            if (isNaN(orderId)) {
                return res.status(400).json({ error: 'Invalid order ID' });
            }

            const shipments = await Shipment.findByOrderId(orderId);

            res.json({
                message: 'Order shipments retrieved successfully',
                shipments: shipments,
                orderId: orderId
            });

        } catch (error) {
            console.error('Get order shipments error:', error);
            res.status(500).json({
                error: 'Failed to retrieve order shipments',
                message: error.message
            });
        }
    }

    // Get shipments by customer ID
    static async getShipmentsByCustomer(req, res) {
        try {
            const customerId = parseInt(req.params.customerId);
            
            if (isNaN(customerId)) {
                return res.status(400).json({ error: 'Invalid customer ID' });
            }

            const shipments = await Shipment.findByCustomerId(customerId);

            res.json({
                message: 'Customer shipments retrieved successfully',
                shipments: shipments,
                customerId: customerId
            });

        } catch (error) {
            console.error('Get customer shipments error:', error);
            res.status(500).json({
                error: 'Failed to retrieve customer shipments',
                message: error.message
            });
        }
    }

    // Update shipment status
    static async updateShipmentStatus(req, res) {
        try {
            const shipmentId = parseInt(req.params.id);
            
            if (isNaN(shipmentId)) {
                return res.status(400).json({ error: 'Invalid shipment ID' });
            }

            // Validate request body
            const { error, value } = updateStatusSchema.validate(req.body);
            if (error) {
                return res.status(400).json({
                    error: 'Validation failed',
                    details: error.details[0].message
                });
            }

            const updated = await Shipment.updateStatus(shipmentId, value.status);

            if (!updated) {
                return res.status(404).json({ error: 'Shipment not found' });
            }

            const updatedShipment = await Shipment.findById(shipmentId);

            res.json({
                message: 'Shipment status updated successfully',
                shipment: updatedShipment
            });

        } catch (error) {
            console.error('Update shipment status error:', error);
            res.status(500).json({
                error: 'Failed to update shipment status',
                message: error.message
            });
        }
    }

    // Get shipping quote
    static async getShippingQuote(req, res) {
        try {
            const { weight, dimensions, shippingMethod, fromZip, toZip } = req.query;

            if (!weight || !dimensions || !shippingMethod) {
                return res.status(400).json({ 
                    error: 'Missing required parameters: weight, dimensions, shippingMethod' 
                });
            }

            const cost = await Shipment.calculateShippingCost(
                parseFloat(weight), 
                dimensions, 
                shippingMethod, 
                fromZip, 
                toZip
            );

            const estimatedDelivery = ShippingProvider.calculateEstimatedDelivery(shippingMethod);

            res.json({
                message: 'Shipping quote calculated successfully',
                quote: {
                    shippingCost: cost,
                    estimatedDelivery: estimatedDelivery,
                    shippingMethod: shippingMethod,
                    weight: parseFloat(weight),
                    dimensions: dimensions
                }
            });

        } catch (error) {
            console.error('Get shipping quote error:', error);
            res.status(500).json({
                error: 'Failed to calculate shipping quote',
                message: error.message
            });
        }
    }

    // Get all shipments (admin)
    static async getAllShipments(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 50;
            const offset = parseInt(req.query.offset) || 0;

            const shipments = await Shipment.findAll(limit, offset);

            res.json({
                message: 'Shipments retrieved successfully',
                shipments: shipments,
                pagination: {
                    limit: limit,
                    offset: offset,
                    count: shipments.length
                }
            });

        } catch (error) {
            console.error('Get all shipments error:', error);
            res.status(500).json({
                error: 'Failed to retrieve shipments',
                message: error.message
            });
        }
    }
}

module.exports = ShippingController;