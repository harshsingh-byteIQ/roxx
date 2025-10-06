import Redis from 'ioredis';

let redisClient;

const connectRedis = async () => {
  try {
    redisClient = new Redis(process.env.REDIS_URL, {
      retryStrategy(times) {
        return Math.min(times * 50, 2000);
      },
    });

    redisClient.on('connect', () => {
      console.log('Connected to Redis');
    });

    redisClient.on('error', (err) => {
      console.error('Redis connection error:', err);
    });

    redisClient.on('close', () => {
      console.warn('Redis connection closed');
    });

    return redisClient;
  } catch (error) {
    console.error('Failed to initialize Redis client:', error);
    process.exit(1);
  }
};

export { connectRedis, redisClient };
