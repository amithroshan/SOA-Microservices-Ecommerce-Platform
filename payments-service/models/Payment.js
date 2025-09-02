const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Payment {
    constructor(paymentData) {
        this.id = paymentData.id;
        this.orderId = paymentData.order_id || paymentData.orderId;
        this.customerId = paymentData.customer_id || paymentData.customerId;
        this.transactionId = paymentData.transaction_id || paymentData.transactionId;
        this.amount = parseFloat(paymentData.amount);
        this.currency = paymentData.currency;
        this.paymentMethod = paymentData.payment_method || paymentData.paymentMethod;
        this.status = paymentData.status;

        // Parse JSON safely
        try {
            this.gatewayResponse = typeof paymentData.gateway_response === 'string'
                ? JSON.parse(paymentData.gateway_response)
                : paymentData.gateway_response || paymentData.gatewayResponse || {};
        } catch (err) {
            this.gatewayResponse = {};
        }

        this.createdAt = paymentData.created_at || paymentData.createdAt;
        this.updatedAt = paymentData.updated_at || paymentData.updatedAt;
    }

    static async create(paymentData) {
        try {
            const transactionId = paymentData.transactionId || uuidv4();

            const [result] = await db.execute(
                `INSERT INTO payments 
                 (order_id, customer_id, transaction_id, amount, currency, payment_method, status, gateway_response) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    paymentData.orderId,
                    paymentData.customerId,
                    transactionId,
                    paymentData.amount,
                    paymentData.currency,
                    paymentData.paymentMethod,
                    paymentData.status,
                    JSON.stringify(paymentData.gatewayResponse || {})
                ]
            );

            return await Payment.findById(result.insertId);
        } catch (error) {
            throw error;
        }
    }

    static async findById(id) {
        try {
            const [rows] = await db.execute('SELECT * FROM payments WHERE id = ?', [id]);
            if (rows.length === 0) return null;
            return new Payment(rows[0]);
        } catch (error) {
            throw error;
        }
    }

    static async findByOrderId(orderId) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC',
                [orderId]
            );
            return rows.map(row => new Payment(row));
        } catch (error) {
            throw error;
        }
    }

    static async findByTransactionId(transactionId) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM payments WHERE transaction_id = ?',
                [transactionId]
            );
            if (rows.length === 0) return null;
            return new Payment(rows[0]);
        } catch (error) {
            throw error;
        }
    }

    static async findAll(limit = 50, offset = 0) {
        try {
            // Ensure numeric values
            limit = parseInt(limit, 10);
            offset = parseInt(offset, 10);

            const [rows] = await db.execute(
                `SELECT * FROM payments ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`
            );

            return rows.map(row => new Payment(row));
        } catch (error) {
            throw error;
        }
    }

    static async updateStatus(paymentId, newStatus, gatewayResponse = null) {
        try {
            const updateData = [newStatus];
            let sql = 'UPDATE payments SET status = ?, updated_at = NOW()';

            if (gatewayResponse) {
                sql += ', gateway_response = ?';
                updateData.push(JSON.stringify(gatewayResponse));
            }

            sql += ' WHERE id = ?';
            updateData.push(paymentId);

            const [result] = await db.execute(sql, updateData);
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    static async findByCustomerId(customerId) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM payments WHERE customer_id = ? ORDER BY created_at DESC',
                [customerId]
            );
            return rows.map(row => new Payment(row));
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Payment;
