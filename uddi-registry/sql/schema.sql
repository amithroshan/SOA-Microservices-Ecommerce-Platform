-- Create UDDI Registry Database
CREATE DATABASE IF NOT EXISTS uddi_registry;
USE uddi_registry;

-- Business Entities Table
CREATE TABLE business_entities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    business_key VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    contact_person VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_business_key (business_key),
    INDEX idx_name (name)
);

-- Business Services Table
CREATE TABLE business_services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_key VARCHAR(255) UNIQUE NOT NULL,
    business_id INT NOT NULL,
    service_name VARCHAR(255) NOT NULL,
    description TEXT,
    service_type ENUM('SOAP', 'REST') DEFAULT 'SOAP',
    wsdl_url VARCHAR(500),
    endpoint_url VARCHAR(500),
    status ENUM('active', 'inactive', 'deprecated') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (business_id) REFERENCES business_entities(id) ON DELETE CASCADE,
    INDEX idx_service_key (service_key),
    INDEX idx_service_name (service_name),
    INDEX idx_business_id (business_id)
);

-- Binding Templates Table (Optional - for advanced UDDI features)
CREATE TABLE binding_templates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    binding_key VARCHAR(255) UNIQUE NOT NULL,
    service_id INT NOT NULL,
    access_point VARCHAR(500),
    url_type ENUM('http', 'https', 'ftp', 'mailto', 'other') DEFAULT 'http',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES business_services(id) ON DELETE CASCADE,
    INDEX idx_binding_key (binding_key),
    INDEX idx_service_id (service_id)
);