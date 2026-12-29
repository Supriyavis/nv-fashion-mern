# NV Fashion — Full-Stack MERN E-Commerce Platform

A production-ready **MERN Stack** (MongoDB, Express.js, React.js + Vite, Node.js) fashion e-commerce marketplace featuring Men's, Women's, Festive, and Winter Collections, multi-image product galleries, Razorpay Online + UPI QR + Cash on Delivery (COD) checkout, Cloudinary image hosting, and a full Admin Dashboard.

## Project Structure

```text
NV fashion/
├── frontend/                # React 18 + Vite + Tailwind CSS + Axios + React Router
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── components/      # Header, Footer, ProductCard, QuickViewModal, ProtectedRoute
│       ├── context/         # AuthContext, CartContext, ToastContext
│       ├── pages/           # Home, Shop, WinterCollection, ProductDetails, Cart, Checkout, Account, Auth, AdminDashboard, Policies
│       ├── services/        # Axios API client
│       └── utils/           # Formatting & Cloudinary URL optimizer
├── backend/                 # Express.js + Mongoose + Razorpay + Cloudinary REST API
│   ├── config/              # env.js, db.js
│   ├── controllers/         # auth, product, category, cart, wishlist, address, review, order, payment, admin, store
│   ├── middleware/          # authMiddleware, errorMiddleware, validateMiddleware, uploadMiddleware
│   ├── models/              # 12 Mongoose schemas (User, Admin, Category, Product, Cart, Wishlist, Address, Order, Payment, Coupon, Review, Inventory)
│   ├── routes/              # Modular Express routers
│   ├── services/            # razorpayService, cloudinaryService, orderService
│   ├── tests/               # Node automated tests
│   ├── utils/               # seed.js, catalogExpansion.js, catalogSeed.js
│   ├── validators/          # express-validator rules
│   └── server.js
├── .env.example
├── .gitignore
└── package.json
```

## Quick Start (Local Development)

### 1. Configure Environment Variables
Copy `.env.example` to `.env` in the root directory and fill in your `MONGODB_URI`, `JWT_SECRET`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, `RAZORPAY_*`, and `CLOUDINARY_*` values.

### 2. Start Backend & Seed Database (Terminal 1)
```powershell
cd "c:\Users\Dr IC\Desktop\NV fashion\backend"
npm install
npm run seed
npm run dev
```

### 3. Start React Frontend (Terminal 2)
```powershell
cd "c:\Users\Dr IC\Desktop\NV fashion\frontend"
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.
