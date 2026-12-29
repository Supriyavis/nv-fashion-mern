# NV Fashion — Stage 1 MERN Migration Checklist

## 1. Inspected Legacy Files (`frontend/` & `backend/`)
- `backend/config/constants.js` — Port config, token secret, default owner credentials, categories.
- `backend/db/catalogSeed.js` — 80 curated fashion products (Sarees, Kurtas, Shirts, T-Shirts, Tops, Pants & Jeans, Ethnic & Fusion, Accessories).
- `backend/db/store.js` — `scrypt` password hashing & verification (`hashPassword`, `verifyPassword`), user/admin sanitization.
- `backend/middleware/auth.js` — HMAC-SHA256 token signing (`signAdminToken`) & verification (`verifyAdminToken`).
- `backend/models/*.js` — Mongoose schemas for `Product`, `Customer`, `Admin`.
- `backend/routes/productRoutes.js` & `authRoutes.js` — Product catalog CRUD, user registration/sign-in, admin authentication.
- `frontend/js/services/api.js` & `frontend/js/state/store.js` — Client API calls, cart/wishlist persistence, currency formatting (`INR`).

## 2. Reusable Business Logic Migrated
- `scrypt` salted password hashing + timing-safe verification -> `server/src/utils/crypto.js`
- HMAC-SHA256 stateless token generation/verification -> `server/src/utils/crypto.js` & `server/src/middleware/auth.js`
- 80-item `catalogSeed.js` data -> migrated & enriched with `brand`, `originalPrice`, `discountedPrice`, `discountPercentage`, `rating`, `reviewsCount`, section flags, and mapped across the 7 Stage 1 categories (`Women's Fashion`, `Men's Fashion`, `Footwear`, `Accessories`, `Beauty`, `Electronics`, `Home & Living`) in `server/src/data/seedCatalog.js`.
- Client cart/wishlist/auth state & INR formatting -> migrated to Redux Toolkit slices (`client/src/store/slices/`) and Axios services (`client/src/services/`).

## 3. Stage 1 Scope Checklist
- [x] Preserve legacy `frontend/` and `backend/` folders untouched
- [x] Build Express + Mongoose + MongoDB backend in `server/`
- [x] Migrate & expand seed catalog into MongoDB with all 7 categories
- [x] Build React + Vite + Tailwind + Redux Toolkit + Axios + React Router + Lucide React client in `client/`
- [x] Implement all 19 Homepage sections, Catalog filtering, Search suggestions, Product Quick View, Product Detail, Cart, Wishlist, Login/Register, Account, Newsletter
- [x] Exclude fake checkout / fake payment flows (reserved for Stage 2)
