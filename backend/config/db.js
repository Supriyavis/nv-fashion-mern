const mongoose = require('mongoose');
const { MONGODB_URI } = require('./env');

async function connectDB() {
    mongoose.set('strictQuery', true);

    const conn = await mongoose.connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 8000
    });

    console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
}

module.exports = connectDB;
