const multer = require('multer');
const { AppError } = require('../middleware/errorMiddleware');

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB per image
        files: 6
    },
    fileFilter: (req, file, cb) => {
        if (!ALLOWED_MIME.includes(file.mimetype)) {
            return cb(new AppError('Only JPG, PNG, and WebP images are allowed.', 400));
        }
        cb(null, true);
    }
});

module.exports = upload;
