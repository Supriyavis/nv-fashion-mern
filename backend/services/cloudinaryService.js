const { v2: cloudinary } = require('cloudinary');
const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET
} = require('../config/env');
const { AppError } = require('../middleware/errorMiddleware');

let configured = false;

function ensureCloudinary() {
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
        throw new AppError('Cloudinary credentials are not configured on the server.', 500);
    }
    if (!configured) {
        cloudinary.config({
            cloud_name: CLOUDINARY_CLOUD_NAME,
            api_key: CLOUDINARY_API_KEY,
            api_secret: CLOUDINARY_API_SECRET
        });
        configured = true;
    }
}

function uploadImageBuffer(buffer, folder = 'nv-fashion/products') {
    ensureCloudinary();
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: 'image',
                transformation: [
                    { width: 1200, height: 1500, crop: 'limit' },
                    { quality: 'auto', fetch_format: 'auto' }
                ]
            },
            (err, result) => {
                if (err) return reject(new AppError(`Image upload failed: ${err.message}`, 500));
                resolve({
                    url: result.secure_url,
                    publicId: result.public_id
                });
            }
        );
        stream.end(buffer);
    });
}

async function deleteCloudinaryImage(publicId) {
    if (!publicId) return;
    ensureCloudinary();
    await cloudinary.uploader.destroy(publicId);
}

module.exports = {
    uploadImageBuffer,
    deleteCloudinaryImage
};
