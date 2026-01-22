const { Pool } = require('pg');

const connectDB = () => {
    const pool = new Pool({
        user: 'postgres',
        host: 'localhost',
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT,
    });

    pool.on('error', (err) => {
        console.error('Unexpected error on idle PostgreSQL client', err);
    });

    return pool;
};

module.exports = connectDB;