<div align="center">

# 🗳️ BlockVote — Decentralized Blockchain Voting System

[![Solidity](https://img.shields.io/badge/Solidity-0.8.19-363636?logo=solidity)](https://docs.soliditylang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://reactjs.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.19-yellow?logo=hardhat)](https://hardhat.org/)
[![Ethers.js](https://img.shields.io/badge/Ethers.js-6.x-blue)](https://ethers.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

**A fully decentralized, tamper-proof voting platform built on the Ethereum blockchain.**  
Every vote is cryptographically secured, publicly verifiable, and permanently recorded on-chain.

[Live Demo](#) · [Smart Contract](#) · [Report Bug](issues) · [Request Feature](issues)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
- [Smart Contract](#-smart-contract)
- [Frontend Guide](#-frontend-guide)
- [Backend API](#-backend-api)
- [Deployment](#-deployment)
- [Environment Variables](#-environment-variables)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌐 Overview

BlockVote eliminates the risks of traditional voting systems — fraud, tampering, and opacity — by moving the entire election process onto the Ethereum blockchain. Admins create elections and add candidates via smart contracts. Voters connect their MetaMask wallets and cast votes that are recorded immutably on-chain.

**No central authority. No black boxes. Just code.**

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔒 **Tamper-Proof Votes** | Votes are written to the Ethereum blockchain — immutable and permanent |
| 👁️ **Full Transparency** | Anyone can audit all votes and tallies via public blockchain data |
| 🔑 **Wallet-Based Identity** | One MetaMask wallet = one vote per election |
| ⚡ **Instant Tallying** | Smart contracts count votes in real time — no manual counting |
| 🏆 **Automatic Winner** | Contract determines the winner on-chain after election ends |
| 🛡️ **Admin Panel** | Create elections, add candidates, end elections — all on-chain |
| 📊 **Live Results** | Real-time vote percentage bars and live election status |
| 🌍 **Multi-Election** | Support for unlimited concurrent elections |
| 🔐 **Double-Vote Prevention** | Contract-enforced: one wallet, one vote per election |
| 📱 **Responsive UI** | Mobile-first dark-mode interface |

---

## 🛠️ Tech Stack

### Blockchain
- **Solidity 0.8.19** — Smart contract language
- **Hardhat** — Ethereum development environment & testing
- **Ethers.js v6** — Blockchain interaction library
- **OpenZeppelin** — Security best practices
- **Sepolia / Hardhat Network** — Testnet + local dev chain

### Frontend
- **React 18** — UI framework
- **Vite** — Lightning-fast build tool
- **TailwindCSS 3** — Utility-first styling
- **React Router v6** — Client-side routing
- **React Hot Toast** — Notifications
- **Lucide React** — Icons
- **Framer Motion** — Animations

### Backend (REST API)
- **Node.js + Express** — API server
- **Mongoose + MongoDB** — Off-chain data (user metadata)
- **JWT + MetaMask Signature Auth** — Wallet-based authentication
- **Helmet, CORS, Rate Limiter** — Security middleware

---

## 📁 Project Structure

```
blockchain-voting/
│
├── contracts/
│   └── Voting.sol              # Main smart contract
│
├── scripts/
│   └── deploy.js               # Deployment + seed script
│
├── test/
│   └── Voting.test.js          # Hardhat unit tests
│
├── hardhat.config.js           # Hardhat configuration
├── package.json                # Root (blockchain) dependencies
│
├── frontend/                   # React + Vite application
│   ├── src/
│   │   ├── context/
│   │   │   └── Web3Context.jsx # MetaMask + contract state
│   │   ├── pages/
│   │   │   ├── Home.jsx        # Landing page
│   │   │   ├── Elections.jsx   # Election listing
│   │   │   ├── ElectionDetail.jsx # Vote page
│   │   │   ├── Results.jsx     # Live results
│   │   │   └── AdminPanel.jsx  # Admin CRUD
│   │   ├── components/
│   │   │   └── Navbar.jsx      # Navigation
│   │   ├── utils/
│   │   │   ├── VotingABI.json  # Contract ABI
│   │   │   └── contractConfig.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── backend/                    # Express REST API
    ├── src/
    │   ├── routes/
    │   │   ├── auth.js         # Wallet auth (JWT)
    │   │   ├── elections.js    # Read election data
    │   │   └── votes.js        # Vote checks & results
    │   └── index.js            # Server entry point
    ├── abi/
    │   └── VotingABI.json      # Contract ABI for backend
    └── package.json
```

---

## 🔧 Prerequisites

Make sure you have these installed before starting:

| Tool | Version | Download |
|---|---|---|
| **Node.js** | v18+ | [nodejs.org](https://nodejs.org/) |
| **npm** | v9+ | Included with Node |
| **Git** | Latest | [git-scm.com](https://git-scm.com/) |
| **MetaMask** | Latest | [metamask.io](https://metamask.io/) |
| **MongoDB** (optional) | v6+ | [mongodb.com](https://www.mongodb.com/) |

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/blockchain-voting.git
cd blockchain-voting
```

### 2. Install all dependencies

```bash
# Root (Hardhat)
npm install

# Frontend
cd frontend && npm install && cd ..

# Backend
cd backend && npm install && cd ..
```

### 3. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` with your values (see [Environment Variables](#-environment-variables)).

### 4. Compile the smart contract

```bash
npm run compile
```

### 5. Run tests

```bash
npm test
```

Expected output:
```
  Voting Contract
    Deployment
      ✓ sets deployer as admin
      ✓ starts with 0 elections
    Elections
      ✓ admin can create election
      ✓ non-admin cannot create election
      ✓ rejects invalid time range
      ✓ admin can add candidates
    Voting
      ✓ voter can cast a vote
      ✓ prevents double voting
      ✓ tallies votes correctly
      ✓ rejects invalid candidate index
      ✓ rejects votes after end
    Results
      ✓ returns correct winner after election ends
      ✓ blocks winner query during active election
    Admin
      ✓ admin can end election early
      ✓ admin can transfer role

  15 passing
```

### 6. Start local blockchain

```bash
npm run node
```

This starts a local Hardhat Network on `http://127.0.0.1:8545` with 20 funded test accounts.

### 7. Deploy the contract (new terminal)

```bash
npm run deploy:local
```

This deploys the contract, seeds demo elections/candidates, and updates the frontend config files automatically.

### 8. Start the backend

```bash
npm run backend:dev
```

Backend runs on `http://localhost:5000`

### 9. Start the frontend

```bash
npm run frontend:dev
```

Frontend runs on `http://localhost:3000`

### 10. Connect MetaMask

1. Open MetaMask → **Add Network** → **Add Manually**
2. Use these settings:
   - **Network Name:** Hardhat Local
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `31337`
   - **Currency Symbol:** `ETH`
3. Import a test account using one of the private keys printed by `npm run node`
4. Open `http://localhost:3000` and click **Connect Wallet**

---

## 📜 Smart Contract

### Contract: `Voting.sol`

Deployed on Sepolia testnet at: `0x...` *(update after deployment)*

### Key Functions

| Function | Access | Description |
|---|---|---|
| `createElection(title, desc, start, end)` | Admin | Create a new election |
| `addCandidate(electionId, name, party, imageUrl)` | Admin | Add candidate to election |
| `castVote(electionId, candidateIndex)` | Any voter | Cast a vote |
| `endElection(electionId)` | Admin | End election early |
| `getElection(id)` | Public | Get election details |
| `getCandidates(electionId)` | Public | Get all candidates |
| `checkVoted(electionId, address)` | Public | Check if address has voted |
| `getWinner(electionId)` | Public | Get winner (after end) |
| `transferAdmin(newAdmin)` | Admin | Transfer admin role |

### Events

```solidity
event ElectionCreated(uint256 indexed electionId, string title, uint256 startTime, uint256 endTime);
event CandidateAdded(uint256 indexed electionId, uint256 candidateId, string name);
event VoteCast(uint256 indexed electionId, address indexed voter, uint256 candidateIndex);
event ElectionEnded(uint256 indexed electionId);
```

---

## 🎨 Frontend Guide

### Pages

| Route | Page | Description |
|---|---|---|
| `/` | Home | Landing page with features and CTA |
| `/elections` | Elections | Browse all elections with filters |
| `/elections/:id` | ElectionDetail | View candidates and cast vote |
| `/results` | Results | Live vote tallies and winner |
| `/admin` | AdminPanel | Create elections, add candidates (admin only) |

### How Voting Works (Frontend Flow)

```
User connects MetaMask
       ↓
Browses Elections page
       ↓
Clicks into an active election
       ↓
Selects a candidate card
       ↓
Clicks "Vote for [Name]"
       ↓
MetaMask popup → Confirm transaction
       ↓
Transaction mined on blockchain
       ↓
UI updates: "You have voted ✓"
       ↓
Etherscan link to transaction
```

---

## 🔌 Backend API

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Server health check |
| `POST` | `/auth/nonce` | Get sign challenge for wallet |
| `POST` | `/auth/verify` | Verify signature, get JWT |
| `GET` | `/elections` | List all elections |
| `GET` | `/elections/:id` | Get election + candidates |
| `GET` | `/votes/check/:electionId/:address` | Check if address voted |
| `GET` | `/votes/results/:electionId` | Get vote results with % |

### Example Response — `GET /api/elections/1`

```json
{
  "election": {
    "id": 1,
    "title": "General Presidential Election 2024",
    "description": "Vote for the next President.",
    "startTime": 1700000000,
    "endTime": 1700604800,
    "isActive": true,
    "totalVotes": 142
  },
  "candidates": [
    { "id": 1, "name": "Alice Johnson", "party": "Democratic Party", "voteCount": 89 },
    { "id": 2, "name": "Bob Williams",  "party": "Republican Party", "voteCount": 53 }
  ]
}
```

---

## 🌐 Deployment

### Deploy to Sepolia Testnet

1. Get Sepolia ETH from [sepoliafaucet.com](https://sepoliafaucet.com/)
2. Get an Infura/Alchemy RPC URL
3. Update `.env`:

```env
PRIVATE_KEY=your_wallet_private_key
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
ETHERSCAN_API_KEY=your_key
```

4. Deploy:

```bash
npm run deploy:sepolia
```

5. Verify on Etherscan (optional):

```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
```

### Deploy Frontend to Vercel

```bash
cd frontend
npm run build

# Install Vercel CLI
npm i -g vercel
vercel --prod
```

Set environment variable on Vercel:
- `VITE_CONTRACT_ADDRESS` = your deployed contract address

---

## 🔐 Environment Variables

### Root `.env`

```env
# Wallet (never commit this!)
PRIVATE_KEY=your_private_key_here

# RPC Endpoints
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
MUMBAI_RPC_URL=https://polygon-mumbai.infura.io/v3/YOUR_PROJECT_ID

# Block Explorer API Keys
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key

# Backend
PORT=5000
MONGODB_URI=mongodb://localhost:27017/blockchain_voting
JWT_SECRET=change_this_to_a_long_random_string
FRONTEND_URL=http://localhost:3000

# Frontend (Vite reads VITE_ prefix)
VITE_CONTRACT_ADDRESS=0x...
VITE_API_URL=http://localhost:5000/api
VITE_CHAIN_ID=31337
```

> ⚠️ **Never commit your `.env` file.** It's in `.gitignore` by default.

---

## 🧪 Running Tests

```bash
# Unit tests
npm test

# With gas report
REPORT_GAS=true npm test

# Coverage
npm run test:coverage
```

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'feat: add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/).

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

Built for the **Full Stack Web Development Internship** project.

> 💡 **Tip:** Star ⭐ this repo if you found it helpful!

---

<div align="center">
  <sub>Built with ❤️ using Ethereum, React, and Hardhat</sub>
</div>
