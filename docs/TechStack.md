# MediVault — Technology Stack Document

## 1. Architecture Overview

MediVault follows a **client-server architecture** with a mobile-first frontend, a RESTful API backend, a relational database for structured health records, and real-time communication for emergency alerts. The physical smart card communicates with the mobile app over Bluetooth Low Energy (BLE).

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│                                                                 │
│   ┌──────────────┐   ┌──────────────┐   ┌───────────────────┐  │
│   │  Mobile App   │   │  Hospital    │   │  Physical Smart   │  │
│   │  (Patient)    │   │  Dashboard   │   │  Card (Hardware)  │  │
│   │  React Native │   │  React.js    │   │  ESP32 + Sensors  │  │
│   └──────┬───────┘   └──────┬───────┘   └────────┬──────────┘  │
│          │                  │              BLE    │             │
└──────────┼──────────────────┼────────────────────┼─────────────┘
           │                  │                    │
           ▼                  ▼                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                        API LAYER                                │
│                                                                 │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │              Node.js + Express.js REST API              │   │
│   │                                                         │   │
│   │  /auth  /patients  /records  /wallet  /hospitals /alerts│   │
│   └─────────────────────────┬───────────────────────────────┘   │
│                             │                                   │
└─────────────────────────────┼───────────────────────────────────┘
                              │
           ┌──────────────────┼──────────────────┐
           ▼                  ▼                  ▼
┌────────────────┐  ┌────────────────┐  ┌────────────────┐
│   PostgreSQL   │  │     Redis      │  │   Socket.IO    │
│   (Primary DB) │  │  (Sessions &   │  │  (Real-time    │
│                │  │   Caching)     │  │   Alerts)      │
└────────────────┘  └────────────────┘  └────────────────┘
```

---

## 2. Frontend

### 2.1 Patient Mobile App

| Aspect | Choice |
|---|---|
| **Framework** | React Native (Expo) |
| **Language** | JavaScript / TypeScript |
| **State Management** | Redux Toolkit |
| **Navigation** | React Navigation v6 |
| **QR Code** | `react-native-qrcode-svg` (generate), `react-native-camera` (scan) |
| **BLE Communication** | `react-native-ble-plx` (connect to smart card hardware) |
| **Charts (Heart Rate)** | `react-native-chart-kit` or `victory-native` |
| **Push Notifications** | Firebase Cloud Messaging (FCM) |
| **Secure Storage** | `react-native-keychain` for tokens and sensitive data |

**Why React Native:** Single codebase for Android and iOS. Expo accelerates hackathon development with managed workflow, OTA updates, and easy BLE library integration.

### 2.2 Hospital Dashboard (Web)

| Aspect | Choice |
|---|---|
| **Framework** | React.js with Vite |
| **Language** | TypeScript |
| **UI Library** | Tailwind CSS + shadcn/ui |
| **State Management** | Zustand |
| **Real-time Updates** | Socket.IO client |
| **QR Scanner** | `html5-qrcode` |
| **Charts & Analytics** | Recharts |
| **Auth Flow** | JWT-based with role guards |

**Why React + Vite:** Fast build times, rich ecosystem, and component reuse. Tailwind + shadcn/ui gives a polished, professional look without heavy design work during a hackathon.

---

## 3. Backend

### 3.1 Core API Server

| Aspect | Choice |
|---|---|
| **Runtime** | Node.js (v20 LTS) |
| **Framework** | Express.js |
| **Language** | TypeScript |
| **API Style** | RESTful with versioned endpoints (`/api/v1/...`) |
| **Authentication** | JWT (access + refresh tokens) |
| **Authorization** | Custom RBAC middleware (patient, hospital_staff, hospital_admin, platform_admin) |
| **Validation** | Zod (schema validation for all request bodies) |
| **File Uploads** | Multer (medical reports, prescriptions as images/PDFs) |
| **Logging** | Winston + Morgan |
| **Rate Limiting** | `express-rate-limit` |

### 3.2 API Endpoints Overview

```
AUTH
  POST   /api/v1/auth/register          — Patient signup
  POST   /api/v1/auth/login             — Login (patient or hospital)
  POST   /api/v1/auth/refresh           — Refresh JWT token
  POST   /api/v1/auth/hospital/register — Hospital registration

PATIENTS
  GET    /api/v1/patients/me            — Get own profile
  PUT    /api/v1/patients/me            — Update profile
  GET    /api/v1/patients/me/card       — Get digital health card data
  GET    /api/v1/patients/me/qr         — Generate session-scoped QR token
  GET    /api/v1/patients/:cardNumber/emergency — Public emergency info (limited)

MEDICAL RECORDS
  GET    /api/v1/records                — List patient's records (filtered)
  POST   /api/v1/records                — Hospital adds a new record
  GET    /api/v1/records/:id            — View specific record
  POST   /api/v1/records/upload         — Patient uploads a document

WALLET
  GET    /api/v1/wallet/balance         — Check wallet balance
  POST   /api/v1/wallet/topup           — Add funds (simulated)
  POST   /api/v1/wallet/pay             — Hospital-initiated payment (patient approves)
  GET    /api/v1/wallet/transactions    — Transaction history

HOSPITALS
  GET    /api/v1/hospitals              — List registered hospitals
  GET    /api/v1/hospitals/:id          — Hospital details
  POST   /api/v1/hospitals/connect      — Patient connects to a hospital
  DELETE /api/v1/hospitals/disconnect   — Patient disconnects

EMERGENCY ALERTS
  POST   /api/v1/alerts/trigger         — Card/app triggers emergency alert
  GET    /api/v1/alerts/incoming        — Hospital views incoming alerts
  PUT    /api/v1/alerts/:id/acknowledge — Hospital acknowledges an alert
  PUT    /api/v1/alerts/:id/cancel      — Patient cancels false alert
```

---

## 4. Database

### 4.1 Primary Database — PostgreSQL

| Aspect | Choice |
|---|---|
| **Database** | PostgreSQL 16 |
| **ORM** | Prisma |
| **Migrations** | Prisma Migrate |

**Why PostgreSQL:** Relational data (patients, hospitals, records, transactions) with strong ACID compliance. Prisma provides type-safe queries and auto-generated TypeScript types.

### 4.2 Core Schema (Simplified)

```
users
  ├── id (UUID, PK)
  ├── card_number (unique, e.g., "MV-2026-00458312")
  ├── full_name
  ├── date_of_birth
  ├── blood_type
  ├── allergies (text[])
  ├── emergency_contacts (jsonb)
  ├── phone
  ├── email
  ├── password_hash
  ├── role (enum: patient, hospital_staff, hospital_admin, platform_admin)
  ├── created_at
  └── updated_at

hospitals
  ├── id (UUID, PK)
  ├── name
  ├── registration_number
  ├── address
  ├── city
  ├── gps_lat, gps_lng
  ├── is_verified (boolean)
  ├── contact_phone
  └── created_at

hospital_connections (patient ↔ hospital membership)
  ├── id (UUID, PK)
  ├── user_id (FK → users)
  ├── hospital_id (FK → hospitals)
  ├── connected_at
  └── is_primary (boolean)

medical_records
  ├── id (UUID, PK)
  ├── user_id (FK → users)
  ├── hospital_id (FK → hospitals)
  ├── record_type (enum: diagnosis, prescription, lab_report, imaging, vaccination, surgery)
  ├── title
  ├── description
  ├── attachments (text[] — file URLs)
  ├── doctor_name
  ├── created_at
  └── updated_at

wallet
  ├── id (UUID, PK)
  ├── user_id (FK → users, unique)
  ├── balance (decimal)
  └── updated_at

transactions
  ├── id (UUID, PK)
  ├── wallet_id (FK → wallet)
  ├── hospital_id (FK → hospitals)
  ├── amount (decimal)
  ├── type (enum: topup, payment, refund)
  ├── description
  ├── status (enum: pending, approved, completed, rejected)
  ├── patient_approval_hash
  └── created_at

emergency_alerts
  ├── id (UUID, PK)
  ├── user_id (FK → users)
  ├── triggered_at
  ├── gps_lat, gps_lng
  ├── heart_rate_bpm
  ├── impact_severity (enum: low, medium, high, critical)
  ├── status (enum: triggered, acknowledged, cancelled, resolved)
  ├── acknowledged_by_hospital_id (FK → hospitals, nullable)
  └── resolved_at

heart_rate_logs
  ├── id (UUID, PK)
  ├── user_id (FK → users)
  ├── bpm (integer)
  ├── recorded_at (timestamp)
  └── source (enum: card_sensor, manual, simulated)
```

### 4.3 Caching Layer — Redis

| Use Case | Details |
|---|---|
| **Session tokens** | Store active JWT sessions for fast validation |
| **QR token cache** | Temporary session-scoped QR tokens (TTL: 5 minutes) |
| **Rate limiting** | Track API request counts per IP/user |
| **Heart rate buffer** | Buffer real-time BPM data before batch-writing to PostgreSQL |

---

## 5. Real-Time Communication

| Aspect | Choice |
|---|---|
| **Library** | Socket.IO |
| **Use Cases** | Emergency alerts to hospital dashboards, live heart rate streaming, payment approval notifications |
| **Rooms** | Each hospital joins a room (`hospital:{id}`). Alerts broadcast to all connected hospitals for a patient. |

**Event Flow for Emergency Alert:**
```
Card detects impact → App receives BLE signal → App emits "emergency:trigger" via Socket.IO
→ Server validates, stores alert, finds connected hospitals
→ Server emits "emergency:incoming" to each hospital room
→ Hospital dashboard shows real-time alert with patient data and location
```

---

## 6. Hardware — Physical Smart Card

### 6.1 Components (Conceptual / Prototype)

| Component | Purpose |
|---|---|
| **ESP32-C3 (or nRF52832)** | Ultra-low-power microcontroller with BLE |
| **MAX30102** | Optical heart rate + SpO2 sensor (PPG-based) |
| **ADXL345 / MPU6050** | 3-axis accelerometer for impact/fall detection |
| **QR Code (printed)** | Static QR on card surface linking to token-based endpoint |
| **CR2032 coin cell** | Battery (6-12 month life with aggressive power management) |
| **NFC tag (passive)** | Backup identity chip — works without battery |

### 6.2 Card Behavior Logic

```
IDLE STATE (default):
  - Heart rate sensor samples every 30 seconds
  - Accelerometer in low-power motion-detect mode
  - BLE advertising at low interval

ACTIVE STATE (triggered by):
  - Accelerometer detects impact > threshold (e.g., > 4g)
  - Heart rate goes abnormal (< 40 bpm or > 180 bpm or undetectable)
  
  Actions:
  → Switch to high-frequency BLE advertising
  → Send emergency payload to paired phone app
  → Payload: { card_number, bpm, impact_g, timestamp }
  → If phone is unreachable for 60 seconds, activate NFC with emergency data
```

### 6.3 Hackathon Simulation

Since building actual hardware is beyond hackathon scope, the prototype will:
- Use a **simulated data feed** (random/scripted BPM and accelerometer values sent via WebSocket or mock BLE).
- Include a **"Simulate Accident" button** in the app that triggers the full emergency flow.
- Show **hardware schematics and component diagrams** in the presentation.

---

## 7. Security

| Layer | Implementation |
|---|---|
| **Data at Rest** | AES-256 encryption for sensitive fields (allergies, conditions) via Prisma middleware |
| **Data in Transit** | TLS 1.3 enforced on all endpoints |
| **Authentication** | JWT with short-lived access tokens (15 min) + long-lived refresh tokens (7 days) |
| **Password Hashing** | bcrypt with salt rounds = 12 |
| **QR Token Security** | Session-scoped, single-use tokens stored in Redis with 5-minute TTL |
| **RBAC** | Middleware checks user role before every protected route |
| **Wallet Security** | Every payment requires patient-side approval (signed hash); double-spend prevention via DB transactions |
| **Input Validation** | Zod schemas on every endpoint; parameterized queries via Prisma (SQL injection proof) |
| **Audit Trail** | All record access and wallet transactions logged with actor, action, timestamp |

---

## 8. DevOps & Deployment (Hackathon)

| Aspect | Choice |
|---|---|
| **Backend Hosting** | Railway or Render (free tier) |
| **Database Hosting** | Railway PostgreSQL or Supabase |
| **Redis** | Upstash (serverless Redis, free tier) |
| **File Storage** | Cloudinary (medical report uploads) |
| **Mobile App** | Expo Go (dev) / EAS Build (demo APK) |
| **Hospital Dashboard** | Vercel (free tier) |
| **Version Control** | GitHub (monorepo) |
| **CI** | GitHub Actions (lint + type check on push) |

### Repository Structure

```
medivault/
├── apps/
│   ├── mobile/              # React Native (Expo) patient app
│   │   ├── src/
│   │   │   ├── screens/
│   │   │   ├── components/
│   │   │   ├── services/    # API calls, BLE service
│   │   │   ├── store/       # Redux slices
│   │   │   └── utils/
│   │   └── app.json
│   │
│   └── dashboard/           # React.js hospital dashboard
│       ├── src/
│       │   ├── pages/
│       │   ├── components/
│       │   ├── hooks/
│       │   └── services/
│       └── vite.config.ts
│
├── server/                  # Node.js + Express API
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/      # auth, rbac, validation
│   │   ├── services/       # business logic
│   │   ├── prisma/         # schema + migrations
│   │   ├── sockets/        # Socket.IO event handlers
│   │   └── utils/
│   └── tsconfig.json
│
├── hardware/               # ESP32 firmware + schematics
│   ├── firmware/
│   └── docs/
│
├── docs/                   # PRD, TechStack, diagrams
├── .github/workflows/
└── README.md
```

---

## 9. Third-Party Services & Libraries Summary

| Category | Service / Library | Purpose |
|---|---|---|
| Auth | jsonwebtoken, bcrypt | Token generation, password hashing |
| Validation | Zod | Request body/param validation |
| Database | Prisma | ORM + migrations |
| Caching | ioredis | Redis client |
| Real-time | Socket.IO | Emergency alerts, live data |
| Push Notifications | Firebase (FCM) | Mobile push for alerts and payments |
| File Uploads | Multer + Cloudinary | Medical document storage |
| QR Generation | `qrcode` (backend), `react-native-qrcode-svg` (mobile) | Dynamic QR codes |
| QR Scanning | `html5-qrcode` (web), `react-native-camera` (mobile) | Card scanning |
| BLE | `react-native-ble-plx` | Smart card communication |
| Charts | Recharts (web), Victory Native (mobile) | Heart rate visualization |
| Maps | React Native Maps + Google Maps API | GPS location in emergency alerts |

---

## 10. Tech Stack Summary Table

| Layer | Technology |
|---|---|
| **Mobile App** | React Native (Expo) + TypeScript |
| **Web Dashboard** | React.js + Vite + Tailwind + shadcn/ui |
| **Backend API** | Node.js + Express.js + TypeScript |
| **Database** | PostgreSQL + Prisma ORM |
| **Cache / Sessions** | Redis (Upstash) |
| **Real-time** | Socket.IO |
| **Auth** | JWT + bcrypt + RBAC |
| **File Storage** | Cloudinary |
| **Push Notifications** | Firebase Cloud Messaging |
| **Hardware (Concept)** | ESP32 + MAX30102 + ADXL345 + BLE + NFC |
| **Hosting** | Railway (API + DB) / Vercel (Dashboard) / Expo (Mobile) |
| **Version Control** | GitHub (monorepo) |

---

*Built for speed, security, and saving lives.*
