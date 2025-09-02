-- Create database for orders service
CREATE DATABASE IF NOT EXISTS globalbooks_orders;
USE globalbooks_orders;

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    customer_email VARCHAR(100) NOT NULL,
    status ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    total_amount DECIMAL(10, 2) NOT NULL,
    shipping_address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_customer_id (customer_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    book_id INT NOT NULL,
    isbn VARCHAR(13) NOT NULL,
    title VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_book_id (book_id)
);

-- Insert sample orders for testing
INSERT INTO orders (customer_id, customer_name, customer_email, status, total_amount, shipping_address) VALUES
(1, 'John Doe', 'john.doe@email.com', 'pending', 64.98, '123 Main St, New York, NY 10001'),
(2, 'Jane Smith', 'jane.smith@email.com', 'confirmed', 74.98, '456 Oak Ave, Los Angeles, CA 90210'),
(3, 'Bob Johnson', 'bob.johnson@email.com', 'processing', 29.99, '789 Pine Rd, Chicago, IL 60601');

-- Insert sample order items
INSERT INTO order_items (order_id, book_id, isbn, title, quantity, unit_price, total_price) VALUES
(1, 1, '9780132350884', 'Clean Code', 1, 29.99, 29.99),
(1, 2, '9780201616224', 'The Pragmatic Programmer', 1, 34.99, 34.99),
(2, 3, '9780596007124', 'Head First Design Patterns', 1, 39.99, 39.99),
(2, 4, '9781617294945', 'Spring in Action', 1, 34.99, 34.99),
(3, 1, '9780132350884', 'Clean Code', 1, 29.99, 29.99);
