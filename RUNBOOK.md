# GPCU Client Runbook & Setup Guide

This document contains step-by-step instructions to configure, seed, and run the **GPCU – AI-Based Smart Agriculture Equipment Booking Platform**.

The project is structured as a monorepo containing three core components:
1. **Backend API**: Node.js + Express + MongoDB
2. **Frontend Web App**: React.js + Vite + Tailwind CSS
3. **Mobile Client**: React Native + Expo

---

## 1. System Prerequisites

Before starting, ensure the following are installed on your system:
* **Node.js**: `v18.0.0` or higher (Recommended: LTS)
* **npm**: `v9.0.0` or higher
* **MongoDB**: A running local instance (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string.

---

## 2. Shared Database Setup & Seeding

The backend server uses MongoDB to store and synchronize user accounts, bookings, equipment specs, and reviews.

1. **Start your local MongoDB service** (if using a local database):
   * **Windows**: Run `net start MongoDB` or verify the service is running in Windows Services.
   * **macOS**: `brew services start mongodb-community`
   * **Linux**: `sudo systemctl start mongod`

2. **Seed the database**:
   * Navigate to the `backend/` folder.
   * Install the dependencies:
     ```bash
     cd backend
     npm install
     ```
   * Populate the database with test equipment, default users (farmer, owner, driver, admin), and sample booking history by running the seed script:
     ```bash
     npm run seed
     ```

---

## 3. Backend Configuration & Start

1. **Environment Variables**:
   In the `backend/` directory, create a new file named `.env`. You can copy the template from `.env.example`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/gpcu
   JWT_SECRET=gpcu_jwt_secret_key_development_only
   CLIENT_URL=http://localhost:5173
   ```
   *Note: Modify the `MONGODB_URI` if you are using MongoDB Atlas or a non-default local connection string.*

2. **Start the API Server**:
   From the `backend/` directory, run:
   ```bash
   npm start
   ```
   The backend server will start and listen on port `5000` (e.g. `http://localhost:5000`).

---

## 4. Frontend Web App Configuration & Start

The Web App allows farmers, equipment owners, and admins to log in, book equipment, list machinery, and manage transactions.

1. **Environment Variables**:
   In the `frontend/` directory, create a `.env` file containing the backend URL:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

2. **Install & Run**:
   From the root folder, navigate to `frontend/`, install dependencies, and start the development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The application will start, usually accessible at `http://localhost:5173`.

---

## 5. Mobile App Configuration & Start (React Native + Expo)

The mobile client is built on Expo. It needs to communicate with the backend server. 

> [!IMPORTANT]
> Because mobile emulators and physical devices run in different network sandboxes than your computer, **they cannot use `localhost` or `127.0.0.1`** to reach the backend. They must connect using the host computer's local IP address.

1. **Install Dependencies**:
   From the root folder, navigate to `mobile/` and install dependencies:
   ```bash
     cd mobile
     npm install
     ```

2. **Find Your Computer's Local IP Address**:
   * **Windows**: Open Command Prompt/PowerShell and run `ipconfig`. Find your IPv4 Address (e.g., `192.168.x.x`).
   * **macOS/Linux**: Open Terminal and run `ifconfig` or `ip a`. Look for the broadcast IP under your active network adapter.

3. **Set API URL in the App**:
   * Open the app in your phone/emulator.
   * On the login page, you will see a text field to set/override the backend connection string.
   * Input the IP address of your host machine, pointing to the port `5000` backend server:
     ```text
     http://<YOUR_LOCAL_IP>:5000/api
     ```
     *(Example: `http://192.168.1.100:5000/api`)*

4. **Launch Expo CLI**:
   ```bash
   npx expo start
   ```

5. **Run the App**:
   * **Physical Device**: Download the **Expo Go** app from the Google Play Store or iOS App Store. Scan the QR code shown in your terminal/browser using your phone's camera (iOS) or the Expo Go scan tool (Android). Make sure your phone is on the **same Wi-Fi network** as your computer.
   * **Android Emulator**: Press `a` in the terminal to load the application on an open Android Studio emulator.
   * **iOS Simulator**: Press `i` in the terminal to load the application on macOS iOS Simulator.

---

## 6. Pre-seeded Demo Accounts

Use the credentials below to log in and test different user workflows. All test accounts share the same password:

**Password**: `Password123!`

| Role | Email |
| :--- | :--- |
| **Admin** | `admin@gpcu.com` |
| **Farmer** | `farmer@gpcu.com` |
| **Equipment Owner** | `owner@gpcu.com` |
| **Driver** | `driver@gpcu.com` |

---

## 7. Troubleshooting Tips

* **MongoDB Connection Issues**: Ensure your MongoDB database server is active and accessible at the connection string specified in the backend's `.env`.
* **Mobile App cannot connect to Backend**: 
  1. Confirm your host computer and mobile device are on the exact same Wi-Fi network.
  2. Verify that your computer's firewall is not blocking incoming requests on port `5000`.
  3. Ensure you updated the URL input in the mobile login screen to your computer's correct local IP address.
