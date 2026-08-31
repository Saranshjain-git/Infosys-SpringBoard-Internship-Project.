const app = require('./app');
const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');
const seedData = async () => {
  try {
    const seed = require('./config/seed');
    await seed();
  } catch (err) {
    console.error('Seeding module failure:', err.message);
  }
};

const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
  try {
    // 1. Connect to Database
    await connectDB();

    // 2. Connect to Redis (failsafe fallback to in-memory)
    await connectRedis();

    // 3. Seed Baseline Data
    await seedData();

    // 4. Start listening
    const server = app.listen(PORT, () => {
      console.log(`================================================`);
      console.log(`🚀 PolicyGPT Server running in ${process.env.NODE_ENV || 'development'} mode`);
      console.log(`🌐 API Endpoint: http://localhost:${PORT}`);
      console.log(`================================================`);
    });

    // Handle system signals for graceful shutdown
    const gracefulShutdown = () => {
      console.log('Received shutdown signal. Stopping server gracefully...');
      server.close(() => {
        console.log('HTTP Server stopped.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

  } catch (error) {
    console.error('Server failed to start:', error.message);
    process.exit(1);
  }
};

startServer();
