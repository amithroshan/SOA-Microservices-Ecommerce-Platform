-- Create database for shipping service
CREATE DATABASE IF NOT EXISTS globalbooks_shipping;
USE globalbooks_shipping;

-- Create shipments table
CREATE TABLE IF NOT EXISTS shipments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    customer_id INT NOT NULL,
    tracking_number VARCHAR(50) UNIQUE NOT NULL,
    carrier ENUM('fedex', 'ups', 'dhl', 'usps') NOT NULL,
    shipping_method ENUM('standard', 'express', 'overnight', 'same_day') NOT NULL,
    status ENUM('pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'returned', 'cancelled') DEFAULT 'pending',
    from_address TEXT NOT NULL,
    to_address TEXT NOT NULL,
    weight DECIMAL(8, 2) NOT NULL,
    dimensions VARCHAR(50) NOT NULL,
    shipping_cost DECIMAL(10, 2) NOT NULL,
    estimated_delivery DATE,
    actual_delivery DATETIME NULL,
    carrier_response JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_id (order_id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_tracking_number (tracking_number),
    INDEX idx_status (status),
    INDEX idx_carrier (carrier),
    INDEX idx_created_at (created_at)
);

-- Insert sample shipments for testing
INSERT INTO shipments (order_id, customer_id, tracking_number, carrier, shipping_method, status, from_address, to_address, weight, dimensions, shipping_cost, estimated_delivery, carrier_response) VALUES
(1, 1, 'GB1692123456789ABC123', 'fedex', 'standard', 'in_transit', 
 'GlobalBooks Warehouse, 123 Industrial Blvd, New York, NY 10001', 
 '123 Main St, New York, NY 10001', 1.50, '12x8x2', 7.99, '2025-09-05',
 '{"success": true, "carrierShipmentId": "DHL_1692123456791_ghi789", "labelUrl": "https://api.dhl.com/labels/label_1692123456791.pdf"}');