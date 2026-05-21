# 🚗 Car Scout — MERN Stack Car Marketplace

A full-stack car buying & selling platform built with MongoDB, Express, React, and Node.js.

---

## 📁 Project Structure

```
car-scout/
├── backend/                  # Node.js + Express API
│   ├── config/
│   │   └── db.js             # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── carController.js
│   │   └── messageController.js
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT auth
│   ├── models/
│   │   ├── User.js
│   │   ├── Car.js
│   │   └── Message.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── carRoutes.js
│   │   └── messageRoutes.js
│   ├── .env
│   ├── package.json
│   └── server.js             # Entry point
│
└── frontend/                 # React App
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   └── CarCard.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Home.js
    │   │   ├── Cars.js
    │   │   ├── CarDetail.js
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── Sell.js
    │   │   └── Compare.js
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

---

## ⚙️ Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- npm

---

## 🚀 How to Run

### Step 1 — Clone & Setup

```bash
# If downloaded as ZIP, just extract it
cd car-scout
```

### Step 2 — Backend Setup

```bash
cd backend
npm install
```

Edit `.env` file:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/carscout
JWT_SECRET=your_secret_key_here_change_this
NODE_ENV=development
```

> For MongoDB Atlas, replace MONGO_URI with your Atlas connection string.

Start backend:
```bash
npm run dev        # Development (with auto-reload)
# OR
npm start          # Production
```

Backend runs at: `http://localhost:5000`
Health check: `http://localhost:5000/api/health`

### Step 3 — Frontend Setup

Open a NEW terminal:
```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/profile | Get profile (auth required) |
| PUT | /api/auth/profile | Update profile (auth required) |
| PUT | /api/auth/save/:carId | Save/unsave car (auth required) |

### Cars
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/cars | Get all cars (with filters) |
| GET | /api/cars/:id | Get single car |
| POST | /api/cars | Create listing (auth required) |
| PUT | /api/cars/:id | Update listing (auth required) |
| DELETE | /api/cars/:id | Delete listing (auth required) |
| GET | /api/cars/my-listings | Get my listings (auth required) |
| POST | /api/cars/compare | Compare multiple cars |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/messages | Send message (auth required) |
| GET | /api/messages/conversations | Get my conversations (auth required) |
| GET | /api/messages/:carId/:userId | Get messages for a car (auth required) |

---

## 🎯 Features

- ✅ User auth (JWT) — buyer & seller roles
- ✅ Car listings with full CRUD
- ✅ Advanced search & filters (20+ params)
- ✅ Price comparison tool
- ✅ EMI calculator
- ✅ Save/wishlist cars
- ✅ Buyer-seller messaging
- ✅ Inspection status badges
- ✅ Seller dashboard with analytics
- ✅ Responsive dark UI

---

## 🌐 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Backend port | 5000 |
| MONGO_URI | MongoDB connection string | mongodb://localhost:27017/carscout |
| JWT_SECRET | JWT signing secret | (change this!) |
| NODE_ENV | Environment | development |
"# Car-Scout" 
