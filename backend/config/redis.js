const redis = require('redis');

let redisClient = null;
let isRedisEnabled = false;

// Safe in-memory fallback mock client if Redis is not running or configured
const mockClient = {
  connect: async () => {
    console.log('Using in-memory caching system (Redis fallback activated).');
    return mockClient;
  },
  on: (event, handler) => {},
  get: async (key) => {
    if (!global.__memoryCache) global.__memoryCache = {};
    const item = global.__memoryCache[key];
    if (item && item.expiry > Date.now()) {
      return item.value;
    } else if (item) {
      delete global.__memoryCache[key];
    }
    return null;
  },
  set: async (key, value) => {
    if (!global.__memoryCache) global.__memoryCache = {};
    global.__memoryCache[key] = { value, expiry: Infinity };
    return 'OK';
  },
  setEx: async (key, seconds, value) => {
    if (!global.__memoryCache) global.__memoryCache = {};
    global.__memoryCache[key] = {
      value,
      expiry: Date.now() + seconds * 1000
    };
    return 'OK';
  },
  del: async (key) => {
    if (global.__memoryCache && global.__memoryCache[key]) {
      delete global.__memoryCache[key];
      return 1;
    }
    return 0;
  },
  quit: async () => {
    global.__memoryCache = {};
  }
};

const connectRedis = async () => {
  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  try {
    redisClient = redis.createClient({
      url: redisUrl,
      socket: {
        reconnectStrategy: (retries) => {
          // stop reconnecting after 3 retries
          if (retries > 3) {
            return false;
          }
          return 1000; // retry after 1 sec
        }
      }
    });

    redisClient.on('error', (err) => {
      // Only log if we are still attempting to connect or connected
      if (redisClient.isOpen) {
        console.warn(`Redis status warning: ${err.message}`);
      }
    });

    await redisClient.connect();
    console.log(`Redis Connected to: ${redisUrl}`);
    isRedisEnabled = true;
  } catch (error) {
    console.warn(`Redis connection failed (${error.message}). Falling back to memory-cache.`);
    redisClient = mockClient;
    await redisClient.connect();
    isRedisEnabled = false;
  }
};

module.exports = {
  connectRedis,
  getClient: () => redisClient || mockClient,
  isRedisEnabled: () => isRedisEnabled
};
