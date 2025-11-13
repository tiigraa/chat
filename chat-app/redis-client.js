const redis = require('redis');

class RedisClient {
    constructor() {
        this.client = redis.createClient({
            socket: {
                host: 'localhost',
                port: 6379
            }
        });
        
        this.client.on('error', (err) => console.log('Redis Client Error', err));
        this.client.on('connect', () => console.log('Connected to Redis'));
        
        this.connect();
    }

    async connect() {
        await this.client.connect();
    }

    async set(key, value) {
        await this.client.set(key, JSON.stringify(value));
    }

    async get(key) {
        const data = await this.client.get(key);
        return data ? JSON.parse(data) : null;
    }

    async hSet(key, field, value) {
        await this.client.hSet(key, field, JSON.stringify(value));
    }

    async hGet(key, field) {
        const data = await this.client.hGet(key, field);
        return data ? JSON.parse(data) : null;
    }

    async hGetAll(key) {
        const data = await this.client.hGetAll(key);
        const result = {};
        for (const [field, value] of Object.entries(data)) {
            result[field] = JSON.parse(value);
        }
        return result;
    }

    async del(key) {
        await this.client.del(key);
    }

    async sadd(key, member) {
        await this.client.sAdd(key, member);
    }

    async smembers(key) {
        return await this.client.sMembers(key);
    }

    async srem(key, member) {
        await this.client.sRem(key, member);
    }

    async publish(channel, message) {
        await this.client.publish(channel, JSON.stringify(message));
    }

    async subscribe(channel, callback) {
        const subscriber = this.client.duplicate();
        await subscriber.connect();
        await subscriber.subscribe(channel, (message) => {
            callback(JSON.parse(message));
        });
        return subscriber;
    }
}

module.exports = new RedisClient();