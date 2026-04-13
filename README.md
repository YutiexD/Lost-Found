# 🔍 Lost & Found

AI-powered lost item recovery platform with blockchain crypto rewards.

## Setup

### 1. Install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install

# Smart Contract (optional)
cd ../contracts
npm install
```

### 2. Create `.env` in root folder

```env
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=any_random_secret
GROQ_API_KEY=your_groq_api_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GMAIL_USER=your_email@gmail.com
GMAIL_PASS=your_gmail_app_password
POLYGON_AMOY_RPC=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_wallet_private_key
ESCROW_CONTRACT_ADDRESS=your_contract_address
```

### 3. Run the app (2 terminals)

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm run dev
```

### 4. Create admin user (optional)

```bash
cd server
node create-admin.js
```

## Tech Stack

**Frontend:** React, Vite, Tailwind CSS  
**Backend:** Node.js, Express, MongoDB  
**AI:** Groq (Llama Vision)  
**Blockchain:** Solidity, Ethers.js, Polygon Amoy  
**Email:** Nodemailer (Gmail)  
**Images:** Cloudinary
