const db = require('../config/database');

class Shipment {
    constructor(shipmentData) {
        this.id = shipmentData.id;
        this.orderId = shipmentData.order_id || shipmentData.orderId;
        this.customerId = shipmentData.customer_id || shipmentData.customerId;
        this.trackingNumber = shipmentData.tracking_number || shipmentData.trackingNumber;
        this.carrier = shipmentData.carrier;
        this.shippingMethod = shipmentData.shipping_method || shipmentData.shippingMethod;
        this.status = shipmentData.status;
        this.fromAddress = shipmentData.from_address || shipmentData.fromAddress;
        this.toAddress = shipmentData.to_address || shipmentData.toAddress;
        this.weight = parseFloat(shipmentData.weight || 0);
        this.dimensions = shipmentData.dimensions;
        this.shippingCost = parseFloat(shipmentData.shipping_cost || shipmentData.shippingCost || 0);
        this.estimatedDelivery = shipmentData.estimated_delivery || shipmentData.estimatedDelivery;
        this.actualDelivery = shipmentData.actual_delivery || shipmentData.actualDelivery;

        if (typeof shipmentData.carrier_response === 'string') {
            try {
                this.carrierResponse = JSON.parse(shipmentData.carrier_response);
            } catch (err) {
                this.carrierResponse = {};
            }
        } else {
            this.carrierResponse = shipmentData.carrier_response || shipmentData.carrierResponse || {};
        }

        this.createdAt = shipmentData.created_at || shipmentData.createdAt;
        this.updatedAt = shipmentData.updated_at || shipmentData.updatedAt;
    }

    static async create(shipmentData) {
        try {
            const trackingNumber = `GB${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

            const carrierResponseObj = shipmentData.carrierResponse || {};

            const [result] = await db.execute(
                `INSERT INTO shipments (order_id, customer_id, tracking_number, carrier, 
                 shipping_method, status, from_address, to_address, weight, dimensions, 
                 shipping_cost, estimated_delivery, carrier_response) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    Number(shipmentData.orderId),
                    Number(shipmentData.customerId),
                    trackingNumber,
                    shipmentData.carrier,
                    shipmentData.shippingMethod,
                    shipmentData.status,
                    shipmentData.fromAddress,
                    shipmentData.toAddress,
                    Number(shipmentData.weight),
                    shipmentData.dimensions,
                    Number(shipmentData.shippingCost),
                    shipmentData.estimatedDelivery,
                    JSON.stringify(carrierResponseObj)
                ]
            );

            return await Shipment.findById(result.insertId);
        } catch (error) {
            throw error;
        }
    }

    static async findById(id) {
        try {
            const [rows] = await db.execute('SELECT * FROM shipments WHERE id = ?', [Number(id)]);
            if (rows.length === 0) return null;
            return new Shipment(rows[0]);
        } catch (error) {
            throw error;
        }
    }

    static async findByOrderId(orderId) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM shipments WHERE order_id = ? ORDER BY created_at DESC',
                [Number(orderId)]
            );
            return rows.map(row => new Shipment(row));
        } catch (error) {
            throw error;
        }
    }

    static async findByTrackingNumber(trackingNumber) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM shipments WHERE tracking_number = ?',
                [trackingNumber]
            );
            if (rows.length === 0) return null;
            return new Shipment(rows[0]);
        } catch (error) {
            throw error;
        }
    }

    static async findAll(limit = 50, offset = 0) {
        try {
            // MySQL LIMIT and OFFSET cannot be bound as prepared statement parameters
            limit = Number(limit);
            offset = Number(offset);
            const [rows] = await db.query(
                `SELECT * FROM shipments ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`
            );
            return rows.map(row => new Shipment(row));
        } catch (error) {
            throw error;
        }
    }

    static async updateStatus(shipmentId, newStatus, carrierResponse = null) {
        try {
            const updateData = [newStatus];
            let sql = 'UPDATE shipments SET status = ?, updated_at = NOW()';

            if (carrierResponse) {
                const carrierResponseObj = typeof carrierResponse === 'string' 
                    ? JSON.parse(carrierResponse) 
                    : carrierResponse;
                sql += ', carrier_response = ?';
                updateData.push(JSON.stringify(carrierResponseObj));
            }

            if (newStatus === 'delivered') {
                sql += ', actual_delivery = NOW()';
            }

            sql += ' WHERE id = ?';
            updateData.push(Number(shipmentId));

            const [result] = await db.execute(sql, updateData);
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    static async findByCustomerId(customerId) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM shipments WHERE customer_id = ? ORDER BY created_at DESC',
                [Number(customerId)]
            );
            return rows.map(row => new Shipment(row));
        } catch (error) {
            throw error;
        }
    }

    static async calculateShippingCost(weight, dimensions, shippingMethod, fromZip, toZip) {
        try {
            let baseCost = 5.99;
            if (weight > 1) baseCost += (weight - 1) * 2.5;

            const methodMultipliers = {
                'standard': 1.0,
                'express': 1.5,
                'overnight': 2.5,
                'same_day': 4.0
            };
            baseCost *= methodMultipliers[shippingMethod] || 1.0;

            const distanceMultiplier = Math.random() * 0.5 + 0.75;
            baseCost *= distanceMultiplier;

            return Math.round(baseCost * 100) / 100;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Shipment;
