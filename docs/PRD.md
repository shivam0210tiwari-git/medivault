# MediVault — Product Requirements Document (PRD)

## 1. Overview

**Project Name:** MediVault
**Tagline:** Your Health Identity, Secured and Always With You.
**Type:** Hackathon Project
**Domain:** HealthTech / Digital Health Identity + Payments

MediVault is a unified digital healthcare identity and hospital-restricted payment platform. It provides every user with a smart health card — physical + digital — that carries a unique identity number, real-time heart rate data, emergency auto-alert capabilities, and a wallet usable only at registered hospitals.

---

## 2. Problem Statement

Hospitals today operate in silos. Patients face:

- **Fragmented medical records** — history is scattered across facilities with no single source of truth.
- **Emergency response delays** — when an accident victim arrives unconscious, hospitals have zero context about allergies, blood type, medications, or conditions.
- **Insecure health data** — sensitive records are stored without proper access control or encryption.
- **Uncontrolled medical payments** — no wallet system exists that restricts spending to verified healthcare providers, leading to fraud and fund misuse.
- **No crash/accident detection** — if a person is injured on the road, there is no automated mechanism to alert their connected hospital with their identity and vitals.

There is no single product that combines a secure digital health identity, instant emergency alerting, vitals monitoring, and hospital-only payments.

---

## 3. Aim of the Project

Build a secure, centralized digital healthcare identity system with:

1. A **unique Digital Health Card** (physical card + QR-based digital card) for every registered user.
2. A **fixed card number** permanently tied to one person — their lifetime health identity.
3. A **real-time heart rate tracker** embedded in the physical card that continuously monitors vitals.
4. **Automatic accident detection** — if the card detects a sudden shock/impact or abnormal heart rate, it auto-sends an emergency signal to the user's connected hospitals.
5. A **hospital-restricted wallet** — funds can only be spent at registered, verified hospitals.
6. **Centralized medical records** — every hospital visit, prescription, diagnosis, and report stored in one place.
7. **Role-based access control** — hospitals see only what they need; patients control their own data.

---

## 4. Target Users

| User Type | Description |
|---|---|
| **Patients / Cardholders** | Any individual who registers for a MediVault health card. They carry the card, manage their wallet, and control access to their records. |
| **Hospitals / Clinics** | Registered healthcare providers who scan patient cards, access medical history, receive emergency alerts, and accept wallet payments. |
| **Emergency Responders** | First responders or bystanders who can scan the card's QR to pull up critical emergency info (blood type, allergies, emergency contacts). |
| **Admins** | Platform administrators who manage hospital registrations, verify providers, and oversee system integrity. |

---

## 5. Core Features

### 5.1 Digital Health Card

- Every user gets a **physical smart card** and a **digital QR-based card** in the app.
- The card carries a **permanent unique card number** (e.g., `MV-2026-00458312`) tied to the user for life.
- The QR code on the card is **token-based** — it rotates or is session-scoped so it cannot be cloned or reused maliciously.
- Scanning the QR reveals **tiered information** based on who is scanning:
  - **Emergency scan (public):** Blood type, allergies, emergency contacts, critical conditions.
  - **Hospital scan (authenticated):** Full medical history, prescriptions, past reports.
  - **Self scan (patient):** Everything — including wallet, records, and settings.

### 5.2 Heart Rate Tracker (Hardware Component)

- The physical card embeds a **low-power heart rate sensor** (e.g., PPG-based optical sensor).
- Continuously monitors the cardholder's pulse when the card is on-body (in a lanyard, chest pocket, or wristband variant).
- Heart rate data syncs to the app via **Bluetooth Low Energy (BLE)**.
- Abnormal readings (extreme tachycardia, bradycardia, or flatline) trigger an alert pipeline.

### 5.3 Automatic Accident / Emergency Detection

- The card includes an **accelerometer + shock sensor**.
- If a high-impact event is detected (fall, vehicle crash) combined with abnormal heart rate:
  1. The card **activates automatically** — no user action needed.
  2. Sends an **emergency signal** via the paired smartphone app to all connected hospitals.
  3. The signal includes: **card number, GPS location, heart rate data, emergency medical info**.
  4. Connected hospitals receive a **real-time dashboard alert** with the patient's profile pre-loaded.
- If the user is conscious, they get a 30-second window to cancel the alert (false positive protection).

### 5.4 Centralized Medical Records

- All records stored in a **secure backend database** with encryption at rest and in transit.
- Records include: diagnoses, prescriptions, lab reports, imaging, surgical history, vaccination records.
- Hospitals **add records** after every visit — building a living medical timeline.
- Patients can **upload their own documents** (e.g., scanned reports from non-registered facilities).
- Search and filter by date, hospital, condition, or record type.

### 5.5 Hospital-Restricted Wallet

- Each user has a **MediVault Wallet** — a digital wallet loaded with funds.
- Funds can **only be spent at registered and verified hospitals** — not at shops, ATMs, or online stores.
- Payment flow: Hospital scans patient QR → enters billing amount → patient approves on app → funds transfer.
- Wallet supports: **top-up via UPI/bank transfer, transaction history, spending limits, and auto-pay for recurring treatments**.
- Anti-fraud: Every transaction is logged with hospital ID, timestamp, service description, and patient approval hash.

### 5.6 Hospital Connection & Membership

- Users **link their card to one or more hospitals** (primary hospital, specialists, etc.).
- Hospitals maintain a **membership registry** of connected patients.
- Connected hospitals receive **emergency alerts** for their members.
- Patients can add/remove hospital connections at any time from the app.

### 5.7 Role-Based Access Control (RBAC)

| Role | Permissions |
|---|---|
| Patient | View/edit own profile, manage wallet, upload records, control hospital connections, approve payments |
| Hospital Staff | Scan cards, view patient history (read-only), add new records, receive emergency alerts, request payments |
| Hospital Admin | Manage staff accounts, view aggregate analytics, manage billing |
| Platform Admin | Register/verify hospitals, manage system settings, audit logs |

---

## 6. User Flows

### 6.1 Patient Registration
```
Download App → Sign Up (Aadhaar/ID verification) → Generate Unique Card Number
→ Receive Physical Smart Card by mail → Pair Card with App via BLE
→ Add Hospital Connections → Load Wallet → Ready
```

### 6.2 Hospital Visit
```
Arrive at Hospital → Hospital Staff scans QR on card → System verifies token
→ Staff sees patient medical history → Doctor adds diagnosis/prescription
→ Billing: Hospital sends payment request → Patient approves on app
→ Wallet debited → Receipt generated → Records updated
```

### 6.3 Road Accident (Emergency)
```
Impact detected by card accelerometer → Heart rate goes abnormal
→ 30-second cancel window (if conscious) → No cancel received
→ Card sends emergency signal via paired phone → Signal reaches all connected hospitals
→ Hospital dashboard shows: patient identity, location, vitals, medical history
→ Ambulance dispatched with full patient context
```

### 6.4 Emergency QR Scan by Bystander
```
Bystander finds injured person → Scans QR on the physical card with any phone
→ Sees limited emergency info: blood type, allergies, emergency contacts, critical conditions
→ Calls emergency contact or nearby connected hospital
```

---

## 7. Non-Functional Requirements

| Requirement | Target |
|---|---|
| **Response Time** | Card scan to record display: < 2 seconds |
| **Emergency Alert Latency** | Impact detection to hospital notification: < 10 seconds |
| **Uptime** | 99.9% for core services (records, wallet, alerts) |
| **Data Encryption** | AES-256 at rest, TLS 1.3 in transit |
| **Concurrent Users** | Support 10,000+ simultaneous active sessions |
| **Compliance** | Aligned with healthcare data protection standards (India's DPDP Act) |
| **Scalability** | Horizontally scalable microservices architecture |

---

## 8. Monetization Model (Future Scope)

| Revenue Stream | Description |
|---|---|
| Hospital Subscription | Monthly/annual fee for hospitals to join the MediVault network |
| Premium Card | Advanced card with better sensors, longer battery, NFC payments |
| Transaction Fee | Small percentage on each wallet transaction |
| Insurance Integration | Partner with insurers — direct claim settlement via MediVault records |
| Enterprise API | Sell anonymized, aggregated health data APIs (with consent) for research |

---

## 9. Success Metrics

- **Registration Rate:** Number of users who complete card setup within first month.
- **Hospital Onboarding:** Number of hospitals registered and actively using the system.
- **Emergency Response Time:** Average time from accident detection to hospital acknowledgment.
- **Wallet Adoption:** Percentage of registered users with an active, funded wallet.
- **Record Completeness:** Average number of medical records per active user.
- **False Positive Rate:** Percentage of emergency alerts that are cancelled within the 30-second window.

---

## 10. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Card battery dies | No heart rate / no emergency detection | Low-power design; QR still works passively without power; app sends battery warnings |
| Phone not paired | Emergency signal cannot be sent | Card stores last-known hospital info; NFC backup for offline identity |
| False accident alerts | Hospital fatigue, wasted resources | 30-second cancel window; ML-based impact classification to reduce false positives |
| Data breach | Patient data exposed | End-to-end encryption, regular penetration testing, audit logs, RBAC |
| Hospital refuses to join | Limited network | Incentive programs, government partnerships, insurance tie-ups |

---

## 11. MVP Scope (Hackathon Build)

For the hackathon, the working demo will include:

1. **Patient registration + unique card number generation.**
2. **QR-based digital health card** with tiered access (emergency vs. full).
3. **Medical records CRUD** — hospitals can add, patients can view.
4. **Hospital-restricted wallet** — simulated top-up and payment flow.
5. **Emergency alert simulation** — trigger button simulating impact detection, sending alerts to connected hospital dashboard.
6. **Heart rate display** — simulated or mock sensor data shown on the card/app.
7. **Hospital dashboard** — view connected patients, receive alerts, scan cards.

Hardware (physical card with sensors) will be **demonstrated conceptually** with diagrams and a simulated data feed.

---

*MediVault — Because in an emergency, your identity should speak before you can.*
