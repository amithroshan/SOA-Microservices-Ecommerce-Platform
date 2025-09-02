const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const uddiRoutes = require('./routes/uddiRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/uddi', uddiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'UDDI Registry',
    version: process.env.REGISTRY_VERSION || '1.0',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'GlobalBooks UDDI Registry',
    version: '1.0',
    endpoints: [
      'GET /uddi/businesses - List all businesses',
      'POST /uddi/businesses - Register business',
      'GET /uddi/services - List all services',
      'POST /uddi/services - Register service',
      'GET /uddi/services/search?name=xxx - Search services',
      'GET /uddi/wsdl/:serviceId - Get WSDL location'
    ]
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
});

app.listen(PORT, () => {
  console.log(`UDDI Registry running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});