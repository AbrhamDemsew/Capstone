const { Pool } = require('pg');

const buildPoolConfig = () => {
    if (process.env.DATABASE_URL) {
        return {
            connectionString: process.env.DATABASE_URL,
            ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
        };
    }

    return {
        user: process.env.DB_USER || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        port: Number(process.env.DB_PORT) || 5432,
    };
};

const pool = new Pool(buildPoolConfig());

pool.on('error', (err) => {
    console.error('Unexpected error on idle PostgreSQL client', err);
});

const connectDB = async () => {
    try {
        await pool.query('SELECT 1');
        console.log('Connected to PostgreSQL');
    } catch (error) {
        console.error('PostgreSQL connection error', error);
        throw error;
    }
};

module.exports = { pool, connectDB };