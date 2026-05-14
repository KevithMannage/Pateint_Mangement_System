# Patient Management System

> A full-stack, blockchain-integrated healthcare platform for secure, auditable, and intelligent hospital management.

---

## Overview

The **Patient Management System** combines modern web technologies with **Hyperledger Fabric blockchain**, **IPFS decentralized storage**, and **AI-powered assistance** to deliver a tamper-proof, transparent, and scalable healthcare management platform.

Medical records, appointments, and hospital workflows are recorded on an immutable ledger — ensuring data integrity, auditability, and trust across multiple healthcare organizations.

---

## Key Features

| Feature | Description |
|---|---|
| **User Management** | Patient, doctor & nurse accounts with role-based auth |
| **Patient Records** | Secure medical history with blockchain-backed verification |
| **Appointment System** | Scheduling with immutable logs on Hyperledger Fabric |
| **Document Storage** | Decentralized file storage via IPFS (Pinata) |
| **Blockchain Layer** | Smart contracts, audit trails, and wallet-based identities |
| **AI Assistant** | Medical query support powered by OpenAI / Gemini |

---

## Architecture


- **Frontend** — React + TypeScript for a responsive hospital UI
- **Backend** — Node.js + Express handling auth, APIs, and integrations
- **MongoDB** — Application-level data (users, profiles, metadata)
- **Hyperledger Fabric** — Immutable ledger for critical medical transactions
- **IPFS via Pinata** — Decentralized medical document storage
- **AI APIs** — OpenAI / Gemini for intelligent healthcare assistance

---

## Tech Stack

![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)

---

## Project Structure

```
Patient_Management_System/
├── Frontend/       # React + Vite + TypeScript app
├── Backend/        # Express API, MongoDB, Fabric, IPFS, AI services
├── Contract/       # Hyperledger Fabric chaincode (hospital smart contract)
└── Models/         # Notebook and model assets
```

---

## Prerequisites

Ensure the following are installed before starting:

- **Node.js** 18+ and npm
- **MongoDB**
- **Docker** and Docker Compose
- **Hyperledger Fabric** test network (`fabric-samples/test-network`)

---

## Hyperledger Fabric Setup

> Run these in a **Linux or WSL** environment.

### 1. Install system packages

```bash
sudo apt update
sudo apt install -y curl git docker.io docker-compose nodejs npm
```

### 2. Enable Docker

```bash
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker $USER
newgrp docker
```

### 3. Download Fabric samples, binaries & Docker images

```bash
curl -sSL https://bit.ly/2ysbOFE | bash -s
```

This downloads `fabric-samples`, Fabric binaries, and the required Docker images.

### 4. Navigate to the test network

```bash
cd ~/fabric-samples/test-network
```

### 5. Verify installation

```bash
docker ps
docker images
ls ~/fabric-samples
```

> If the system `nodejs` is too old, install a newer version using `nvm` or NodeSource.

---

## Backend Environment Variables

Create a `Backend/.env` file with the following:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/patient_management
JWT_SECRET=your_jwt_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret
Email=your_email_address
Emailpassword=your_email_app_password

GOOGLE_API_KEY=your_google_api_key
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
AI_PROVIDER=openai
GEMINI_MODEL=gemini-2.5-flash

PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET=your_pinata_secret
```

> **Note:** The backend defaults to port `3000`. The frontend calls `http://localhost:3000` directly — keep this port unless you update the frontend config. Use `REFRESH_TOKEN_SECRET`, not `JWT_REFRESH_SECRET`.

---

## Install Dependencies

```bash
# Backend
cd Backend && npm install

# Frontend
cd Frontend && npm install
```

---

## Running Locally

```bash
# Terminal 1 — Start backend
cd Backend && npm run dev

# Terminal 2 — Start frontend
cd Frontend && npm run dev
```

| Service  | URL                     |
|----------|-------------------------|
| Frontend | http://localhost:5173   |
| Backend  | http://localhost:3000   |

---

## Deploying the Hospital Chaincode

### 1. Create the chaincode folder

```bash
cd ~/fabric-samples
mkdir -p chaincode-myapp && cd chaincode-myapp
```

### 2. Add the contract

Copy the smart contract from the repository:

```bash
cp "/path/to/Patient_Management_System/Contract/contract.js" index.js
```

### 3. Create `package.json`

```json
{
  "name": "hospital-chaincode",
  "version": "1.0.0",
  "description": "Hyperledger Fabric chaincode for the Patient Management System",
  "main": "index.js",
  "scripts": {
    "start": "fabric-chaincode-node start"
  },
  "engines": {
    "node": ">=18"
  },
  "dependencies": {
    "fabric-contract-api": "^2.5.8",
    "fabric-shim": "^2.5.8"
  }
}
```

### 4. Install chaincode dependencies

```bash
npm install
```

### 5. Start the Fabric network

```bash
cd ~/fabric-samples/test-network
./network.sh down
./network.sh up createChannel -c mychannel -ca -s couchdb
```

### 6. Deploy the chaincode

```bash
./network.sh deployCC -c mychannel -ccn hospital -ccp ../chaincode-myapp -ccl javascript
```

---

## Configure Connection Profile & Admin Wallet

After the network is up, copy the connection profile and re-enroll the admin:

```bash
# Copy connection profile
cp ~/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json \
   Backend/config/connection-org1.json

# Re-enroll admin
cd Backend
rm -rf wallet/org1

KEY=$(ls ~/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp/keystore/)
sed -i "s|keystore/.*_sk|keystore/${KEY}|g" enrollAdmin.js

node enrollAdmin.js
```

> `Backend/enrollAdmin.js` contains a hardcoded Fabric base path. Update it if your `fabric-samples` directory differs.

---

## Upgrading the Chaincode

When chaincode changes, redeploy with an incremented version and sequence:

```bash
cd ~/fabric-samples/test-network

./network.sh deployCC \
  -c mychannel \
  -ccn hospital \
  -ccp ../chaincode-myapp \
  -ccl javascript \
  -ccv 2.0 \
  -ccs 2
```

---

## Local Startup Order

Follow this sequence for a clean start:

```
1. Start MongoDB
2. Start Hyperledger Fabric test network
3. Deploy the hospital chaincode
4. Copy connection-org1.json -> Backend/config/
5. Re-enroll the Fabric admin wallet
6. Start Backend  ->  npm run dev
7. Start Frontend ->  npm run dev
```

---

## Troubleshooting

| Problem | Solution |
|---|---|
| Fabric identity errors | Delete `wallet/` folder and re-run `node enrollAdmin.js` |
| MongoDB connection failed | Check `MONGODB_URI` in `Backend/.env` |
| AI chat not working | Verify `OPENAI_API_KEY` or `GOOGLE_API_KEY` |
| Document upload failing | Verify `PINATA_API_KEY` and `PINATA_SECRET` |
| Frontend can't reach backend | Confirm backend is running on `http://localhost:3000` |

---

## Why Blockchain?

Blockchain is the foundation of this platform's trust model:

- **Tamper-evident records** — Critical medical data written to the ledger cannot be silently modified
- **Full auditability** — Every hospital action has an immutable trail
- **No single point of failure** — Data is distributed across nodes
- **Multi-org collaboration** — Secure sharing between Org1, Org2, and beyond
- **Role-based access** — Doctors, nurses, and admins have enforced permissions at the chaincode level

---

## Impact

This platform modernizes hospital management by delivering:

- Secure, decentralized healthcare records
- Transparent and auditable medical workflows
- AI-assisted healthcare decision support
- Scalable multi-organization architecture

---

> Built with Hyperledger Fabric, Node.js, React, MongoDB, and IPFS.
