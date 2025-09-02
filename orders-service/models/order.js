const db = require('../config/database');

class Order {
    constructor(orderData) {
        this.id = orderData.id;
        this.customerId = orderData.customer_id || orderData.customerId;
        this.customerName = orderData.customer_name || orderData.customerName;
        this.customerEmail = orderData.customer_email || orderData.customerEmail;
        this.status = orderData.status;
        this.totalAmount = parseFloat(orderData.total_amount || orderData.totalAmount);
        this.shippingAddress = orderData.shipping_address || orderData.shippingAddress;
        this.items = orderData.items || [];
        this.createdAt = orderData.created_at || orderData.createdAt;
        this.updatedAt = orderData.updated_at || orderData.updatedAt;
    }

    static async create(orderData) {
        const connection = await db.getConnection();
        
        try {
            await connection.beginTransaction();

            // Insert order
            const [orderResult] = await connection.execute(
                `INSERT INTO orders (customer_id, customer_name, customer_email, 
                 status, total_amount, shipping_address) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    orderData.customerId, 
                    orderData.customerName, 
                    orderData.customerEmail,
                    orderData.status, 
                    orderData.totalAmount, 
                    orderData.shippingAddress
                ]
            );

            const orderId = orderResult.insertId;

            // Insert order items
            if (orderData.items && orderData.items.length > 0) {
                for (const item of orderData.items) {
                    await connection.execute(
                        `INSERT INTO order_items (order_id, book_id, isbn, title, 
                         quantity, unit_price, total_price) 
                         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [
                            orderId, 
                            item.bookId, 
                            item.isbn, 
                            item.title, 
                            item.quantity, 
                            item.unitPrice, 
                            item.totalPrice
                        ]
                    );
                }
            }

            await connection.commit();
            return await Order.findById(orderId);

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async findById(id) {
        try {
            id = parseInt(id);
            if (isNaN(id)) throw new Error("Invalid order ID");

            // Get order details
            const [orderRows] = await db.execute(
                'SELECT * FROM orders WHERE id = ?', [id]
            );

            if (orderRows.length === 0) return null;

            // Get order items
            const [itemRows] = await db.execute(
                'SELECT * FROM order_items WHERE order_id = ?', [id]
            );

            const orderData = orderRows[0];
            orderData.items = itemRows.map(item => ({
                id: item.id,
                bookId: item.book_id,
                isbn: item.isbn,
                title: item.title,
                quantity: item.quantity,
                unitPrice: parseFloat(item.unit_price),
                totalPrice: parseFloat(item.total_price)
            }));

            return new Order(orderData);
        } catch (error) {
            throw error;
        }
    }

    static async findAll(limit = 50, offset = 0) {
        try {
            limit = parseInt(limit) || 50;
            offset = parseInt(offset) || 0;

            const [rows] = await db.execute(
                `SELECT o.*, COUNT(oi.id) as item_count 
                 FROM orders o 
                 LEFT JOIN order_items oi ON o.id = oi.order_id 
                 GROUP BY o.id 
                 ORDER BY o.created_at DESC 
                 LIMIT ${limit} OFFSET ${offset}`
            );

            return rows.map(row => new Order(row));
        } catch (error) {
            throw error;
        }
    }

    static async findByCustomerId(customerId) {
        try {
            customerId = parseInt(customerId);
            if (isNaN(customerId)) throw new Error("Invalid customerId");

            const [rows] = await db.execute(
                `SELECT o.*, COUNT(oi.id) as item_count 
                 FROM orders o 
                 LEFT JOIN order_items oi ON o.id = oi.order_id 
                 WHERE o.customer_id = ? 
                 GROUP BY o.id 
                 ORDER BY o.created_at DESC`,
                [customerId]
            );

            return rows.map(row => new Order(row));
        } catch (error) {
            throw error;
        }
    }

    static async updateStatus(orderId, newStatus) {
        try {
            orderId = parseInt(orderId);
            if (isNaN(orderId)) throw new Error("Invalid order ID");

            const [result] = await db.execute(
                'UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?',
                [newStatus, orderId]
            );

            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    static async delete(orderId) {
        const connection = await db.getConnection();
        
        try {
            orderId = parseInt(orderId);
            if (isNaN(orderId)) throw new Error("Invalid order ID");

            await connection.beginTransaction();

            // Delete order items first
            await connection.execute(
                'DELETE FROM order_items WHERE order_id = ?', [orderId]
            );

            // Delete order
            const [result] = await connection.execute(
                'DELETE FROM orders WHERE id = ?', [orderId]
            );

            await connection.commit();
            return result.affectedRows > 0;

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
}

module.exports = Order;
