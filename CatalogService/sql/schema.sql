-- Create database
CREATE DATABASE IF NOT EXISTS globalbooks;
USE globalbooks;

-- Create books table
CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    isbn VARCHAR(13) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO books (isbn, title, author, category, price, stock, description) VALUES
('9780132350884', 'Clean Code', 'Robert C. Martin', 'Programming', 29.99, 50, 'A guide to writing clean, maintainable code'),
('9780201616224', 'The Pragmatic Programmer', 'David Thomas', 'Programming', 34.99, 30, 'Your journey to mastery'),
('9780596007124', 'Head First Design Patterns', 'Eric Freeman', 'Programming', 39.99, 25, 'A brain-friendly guide to design patterns'),
('9781617294945', 'Spring in Action', 'Craig Walls', 'Programming', 44.99, 20, 'Comprehensive guide to Spring Framework'),
('9780134685991', 'Effective Java', 'Joshua Bloch', 'Programming', 42.99, 35, 'Best practices for Java platform'),
('9780321356680', 'Effective C++', 'Scott Meyers', 'Programming', 38.99, 15, 'Improve programs and designs'),
('9780134494166', 'Clean Architecture', 'Robert C. Martin', 'Architecture', 41.99, 40, 'A craftsman guide to software structure'),
('9781449373320', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 'Architecture', 49.99, 28, 'The big ideas behind reliable systems');