# Patient Management System

## 🏥 Patient Management System (Blockchain-Enabled Healthcare Platform)

## 📌 Project Overview

The Patient Management System is a full-stack, blockchain-integrated healthcare platform designed to securely manage patient records, medical history, appointments, and healthcare workflows across hospitals.

The system combines traditional web technologies with Hyperledger Fabric blockchain, ensuring that critical medical data and hospital activities are tamper-proof, auditable, and securely shared across authorized parties only.

This platform also integrates IPFS for decentralized document storage and AI-powered assistance to support healthcare decision-making and patient interaction.

## 🔗 Blockchain Integration (Core Feature)

At the heart of the system is Hyperledger Fabric, used to:

- Record patient admissions, treatments, and appointments
- Maintain a secure and immutable audit trail of hospital activities
- Enable role-based access control for doctors, nurses, and admins
- Ensure data integrity across distributed hospital nodes
- Support trust-based collaboration between healthcare providers

Unlike traditional databases, blockchain helps ensure that critical medical records written to the ledger are tamper-evident and auditable, providing stronger transparency and trust in healthcare operations.

## 🧩 Key Features

### 👤 User Management

- Patient, doctor, and nurse account management
- Role-based authentication and authorization

### 🩺 Patient Records

- Secure storage of medical history
- Blockchain-backed record verification

### 📅 Appointment System

- Scheduling and tracking appointments
- Immutable appointment logs stored on Fabric

### 📄 Medical Document Storage

- IPFS integration via Pinata
- Decentralized file storage with blockchain references

### ⛓️ Blockchain Layer

- Hyperledger Fabric smart contracts (chaincode)
- Immutable hospital workflow tracking
- Admin-enrolled identities using the Fabric wallet system

### 🤖 AI Assistant

- AI-powered healthcare chat system
- Medical query assistance and support responses

## 🏗️ System Architecture

The system is built using a hybrid architecture:

- Frontend (React + TypeScript): Provides a responsive user interface for hospital staff and patients.
- Backend (Node.js + Express): Handles API logic, authentication, and integration with blockchain, MongoDB, IPFS, and AI services.
- Database (MongoDB): Stores application-level data such as users, profiles, and metadata.
- Blockchain (Hyperledger Fabric): Stores critical medical transactions in an immutable ledger.
- IPFS (Pinata): Stores medical documents in a decentralized file system.

## 🔐 Why Blockchain Is Used Here

Blockchain is integrated to solve critical healthcare problems:

- Prevent unauthorized modification of medical records
- Reduce single points of failure in data sharing workflows
- Ensure auditability of hospital actions
- Build trust between multiple healthcare providers
- Support secure multi-organization collaboration such as Org1 and Org2

## ⚙️ Tech Stack

- Frontend: React, Vite, TypeScript
- Backend: Node.js, Express
- Database: MongoDB
- Blockchain: Hyperledger Fabric
- Storage: IPFS (Pinata)
- AI: OpenAI / Gemini APIs

## 🚀 Impact

This system modernizes hospital management by introducing:

- Secure decentralized healthcare records
- Transparent and auditable medical workflows
- AI-assisted healthcare support
- Scalable multi-organization architecture

## 📁 Project Structure

```text
Patient_Management_System/
|-- Frontend/    # React app
|-- Backend/     # Express API, MongoDB, Fabric, IPFS, AI services
|-- Contract/    # Smart contract source used for the hospital workflow
|-- Models/      # Notebook and related model assets
```

## ✅ Prerequisites

Make sure these are installed before starting:

- Node.js 18+ and npm
- MongoDB
- Hyperledger Fabric test network (`fabric-samples/test-network`)
- Docker and Docker Compose

## ⬇️ Install Hyperledger Fabric Requirements

The commands below are for Linux or WSL, which matches the Fabric workflow used in this project.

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

### 3. Download Hyperledger Fabric samples, binaries, and Docker images

```bash
curl -sSL https://bit.ly/2ysbOFE | bash -s
```

This command downloads:

- `fabric-samples`
- Hyperledger Fabric binaries
- Docker images required by the Fabric test network

### 4. Move into the Fabric test network

```bash
cd ~/fabric-samples/test-network
```

### 5. Verify the installation

```bash
docker ps
docker images
ls ~/fabric-samples
```

If `nodejs` from `apt` is too old for your setup, install a newer Node.js version with `nvm` or NodeSource before running the frontend and backend.

## 🔧 Backend Environment Variables

Create `Backend/.env` and add the values your local setup needs:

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

Notes:

- The backend defaults to port `3000`.
- The frontend currently calls `http://localhost:3000` directly in several files, so keep the backend on port `3000` unless you also update the frontend.
- The code uses `REFRESH_TOKEN_SECRET`, not `JWT_REFRESH_SECRET`.

## 📦 Install Dependencies

Install dependencies separately for the backend and frontend:

```bash
cd Backend
npm install
```

```bash
cd Frontend
npm install
```

## ▶️ Start Locally

Start the backend:

```bash
cd Backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd Frontend
npm run dev
```

Typical local URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`

## 🧪 Hyperledger Fabric Local Setup

This project expects the Fabric test network to be running with CouchDB and the `hospital` chaincode deployed.

## 🛠️ Create the Chaincode Project

Before deploying the chaincode, create the chaincode folder that Fabric will use.

### 1. Create the chaincode folder

```bash
cd ~/fabric-samples
mkdir -p chaincode-myapp
cd chaincode-myapp
```

### 2. Create `index.js`

Create an `index.js` file inside `~/fabric-samples/chaincode-myapp` and paste the hospital contract code into it.

You can use the contract already available in this repository:

- Source file: [contract.js](C:\Users\KevithMannage\Desktop\Hospital management system\Patient_Management_System\Contract\contract.js)

If you want to copy it directly from the terminal:

```bash
cp "/mnt/c/Users/KevithMannage/Desktop/Hospital management system/Patient_Management_System/Contract/contract.js" index.js
```

### 3. Create `package.json`

Create a `package.json` file inside the same chaincode folder with this content:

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

Or install the required packages directly:

```bash
npm install fabric-contract-api fabric-shim
```

After that, the chaincode folder is ready for deployment from the Fabric test network.

### 1. Start the Fabric network

```bash
cd ~/fabric-samples/test-network
./network.sh down
./network.sh up createChannel -c mychannel -ca -s couchdb
```

### 2. Deploy the hospital chaincode

```bash
./network.sh deployCC -c mychannel -ccn hospital -ccp ../chaincode-myapp -ccl javascript
```

If your chaincode folder is different, update the `-ccp` path to match your local environment.

## 🔑 Copy Connection Profile and Re-enroll Admin

After bringing up the Fabric network, copy the updated connection profile into the backend and refresh the Org1 admin wallet.

### Copy the new CCP

```bash
cp ~/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json \
   "/mnt/c/Users/KevithMannage/Desktop/Hospital management system/Patient_Management_System/Backend/config/connection-org1.json"
```

### Re-enroll the admin identity

```bash
cd "/mnt/c/Users/KevithMannage/Desktop/Hospital management system/Patient_Management_System/Backend"
rm -rf wallet/org1

KEY=$(ls ~/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp/keystore/)
sed -i "s|keystore/.*_sk|keystore/${KEY}|g" enrollAdmin.js

node enrollAdmin.js
```

Important:

- The commands above are written for a WSL/Linux-style environment.
- In this repository the backend folder name is `Backend`, not `backend`.
- `Backend/enrollAdmin.js` also contains a hardcoded Fabric base path:
  `/home/kevith/fabric-samples/test-network/organizations/peerOrganizations`
  Update it if your `fabric-samples` directory is stored somewhere else.

## ♻️ Update or Upgrade the Chaincode

When the chaincode changes, redeploy it with a new version and sequence:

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

Increase the values when needed:

- `-ccv`: chaincode version
- `-ccs`: sequence number

## 🚦 Local Run Order

For a clean local start, use this order:

1. Start MongoDB
2. Start Hyperledger Fabric test network
3. Deploy the `hospital` chaincode
4. Copy `connection-org1.json` into `Backend/config`
5. Re-enroll the Fabric admin wallet
6. Start the backend with `npm run dev`
7. Start the frontend with `npm run dev`

## 🩹 Troubleshooting

- If Fabric calls fail with missing identity errors, delete the wallet folder and run `node enrollAdmin.js` again.
- If the backend cannot connect to MongoDB, verify `MONGODB_URI` in `Backend/.env`.
- If chat features fail, check `OPENAI_API_KEY` or `GOOGLE_API_KEY`.
- If document upload fails, verify `PINATA_API_KEY` and `PINATA_SECRET`.
- If the frontend cannot reach the backend, confirm the backend is running on `http://localhost:3000`.
