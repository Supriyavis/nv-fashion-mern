const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config();

const app = require('./app');
const { connectMongoDB } = require('./config/db');

const PORT = Number(process.env.PORT || 5001);

async function start() {
    try {
        await connectMongoDB();
        app.listen(PORT, () => {
            console.log(`\n✨ NV Fashion MERN Express Server listening on http://localhost:${PORT}`);
            console.log(`   - Health endpoint : http://localhost:${PORT}/api/health`);
            console.log(`   - Products API    : http://localhost:${PORT}/api/products\n`);
        });
    } catch (err) {
        console.error('❌ Failed to start Express server / connect to MongoDB:', err.message);
        process.exit(1);
    }
}

start();
