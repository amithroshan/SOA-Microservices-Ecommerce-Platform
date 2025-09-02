-- Create database for payments service
CREATE DATABASE IF NOT EXISTS globalbooks_payments;
USE globalbooks_payments;

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    customer_id INT NOT NULL,
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    payment_method ENUM('credit_card', 'debit_card', 'paypal', 'bank_transfer') NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled') DEFAULT 'pending',
    gateway_response JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_id (order_id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_transaction_id (transaction_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Insert sample payments for testing
INSERT INTO payments (order_id, customer_id, transaction_id, amount, currency, payment_method, status, gateway_response) VALUES
(1, 1, 'txn_1692123456789_abc123', 64.98, 'USD', 'credit_card', 'completed', 
 '{"success": true, "authorizationCode": "auth_xyz789", "gatewayTransactionId": "gw_1692123456789"}'),
(2, 2, 'txn_1692123456790_def456', 74.98, 'USD', 'paypal', 'completed', 
 '{"success": true, "paypalTransactionId": "pp_1692123456790", "gatewayTransactionId": "gw_1692123456790"}'),
(3, 3, 'txn_1692123456791_ghi789', 29.99, 'USD', 'credit_card', 'failed', 
 '{"success": false, "errorCode": "INSUFFICIENT_FUNDS", "errorMessage": "Insufficient funds in account"}');