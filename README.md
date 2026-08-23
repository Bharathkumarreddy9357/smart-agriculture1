# GPCU – AI-Based Smart Agriculture Equipment Booking Platform

GPCU is a production-ready, AI-driven agricultural machinery booking platform that connects farmers with equipment owners and drivers. The repository is organized as a monorepo containing a Node.js + Express backend, a React.js + Vite web application, and a React Native (Expo) mobile client.

---

## 1. Project Architecture

The platform utilizes a shared MongoDB database and a single unified backend API, ensuring that all data remains synchronized between desktop browsers and mobile devices in real-time.

```
                 ┌──────────────────────┐
                 │      MongoDB         │
                 │   Single Database     │
                 └──────────▲───────────┘
                            │
                            │
                 ┌──────────┴───────────┐
                 │    Node.js Backend   │
                 │   Express REST API   │
                 │ Authentication       │
                 │ Booking              │
                 │ AI Recommendation    │
                 │ Notifications        │
                 └─────────▲───────┬────┘
                           │       │
                    REST API       REST API
                           │       │
              ┌────────────┘       └────────────┐
              │                                  │
      ┌───────▼────────┐                ┌────────▼───────┐
      │ React Web App  │                │ React Native   │
      │   frontend/    │                │ mobile/        │
      └────────────────┘                └────────────────┘
```

---

## 2. Technology Stack

* **Backend**: Node.js, Express.js, Mongoose (MongoDB ODM), JWT, bcrypt, Multer (local image uploads)
* **Frontend Web**: React.js, Vite, Tailwind CSS, Lucide Icons, Recharts, Context API, Axios
* **Mobile App**: React Native (Expo SDK 57), React Native Stylesheets, Vector Icons, Axios

---

## 3. Folder Structure

```
GPCU/
│
├── backend/
│   ├── src/
│   │   ├── config/             # DB and core configurations
│   │   ├── controllers/        # Route controllers (MVC)
│   │   ├── middleware/         # Auth verification and file uploads
│   │   ├── models/             # Mongoose Schemas (User, Equipment, Bookings, etc.)
│   │   ├── routes/             # REST routing mappings
│   │   ├── services/           # AI Recommendation logic service
│   │   ├── utils/              # Haversine distance calculator & helpers
│   │   ├── scripts/            # DB seed and test scripts
│   │   └── server.js           # API Entry bootstrap
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable widgets (Navbar, Sidebar, cards, etc.)
│   │   ├── context/            # Auth, Notifications, and Favorites contexts
│   │   ├── pages/              # User, Owner, and Admin views
│   │   ├── services/           # Axios central instance configuration
│   │   ├── App.jsx             # React router and layout mappings
│   │   └── main.jsx            # Entry point
│   ├── tailwind.config.js
│   ├── postcss.config.cjs
│   └── package.json
│
├── mobile/
│   ├── src/
│   │   ├── app/                # Expo Router layout & HomeScreen entry
│   │   ├── assets/             # Mobile graphic assets
│   │   └── components/         # Standard UI elements
│   ├── app.json
│   └── package.json
│
└── README.md
```

---

## 4. Prerequisites

* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher
* **MongoDB**: A running local instance (`mongodb://127.0.0.1:27017/gpcu`) or MongoDB Atlas URI

---

## 5. Setup & Installation

### Environment Variables Setup

Create a `.env` file in the `backend/` folder:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/gpcu
JWT_SECRET=gpcu_jwt_secret_key_development_only
CLIENT_URL=http://localhost:5173
```

Create a `.env` file in the `frontend/` folder:
```env
VITE_API_URL=http://localhost:5000/api
```

---

### Step-by-Step Installation

#### 1. Backend Setup & Seeding

```bash
cd backend
npm install
npm run seed  # This runs database seed script to populate demo accounts and listings
npm start     # Starts the API server on port 5000
```

#### 2. Frontend Setup

```bash
cd ../frontend
npm install
npm run dev   # Starts the Vite web client on port 5173
```

#### 3. Mobile Setup

```bash
cd ../mobile
npm install
npx expo start # Launches the Expo Go developer menu
```

---

## 6. AI Recommendation Logic

The intelligent matchmaker evaluates suitable listings out of **100 points**:

1. **Crop Compatibility (Max: 25 pts)**: Matching crop types with equipment specs.
2. **Land Size Compatibility (Max: 20 pts)**: Checking capacity (minimum/maximum acres).
3. **Distance Score (Max: 20 pts)**: Proximity distance check using the **Haversine Formula**.
4. **Availability Score (Max: 15 pts)**: Ensures no booking collision exists on requested date.
5. **Price Score (Max: 10 pts)**: Evaluates hourly rate competitive ranges.
6. **Rating Score (Max: 10 pts)**: Scores owner reviews history.

---

## 7. Demo Accounts & Credentials

Use the following development credentials to sign in. All accounts have the password: **`Password123!`**

* **Admin**: `admin@gpcu.com`
* **Farmer**: `farmer@gpcu.com`
* **Equipment Owner**: `owner@gpcu.com`
* **Driver**: `driver@gpcu.com`
