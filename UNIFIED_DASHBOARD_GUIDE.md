# 🎯 Unified Dashboard Guide

## Overview

The entire IoT Blockchain Authentication System has been consolidated into a single, user-friendly dashboard at `frontend/index.html`.

## 🌟 Features

### Single Page Application

All functionality is now accessible from one unified interface with **5 main sections**:

1. **🏠 Gateway Management**

   - Register new gateway nodes with latitude/longitude coordinates
   - Quick test values provided for easy demonstration

2. **📱 Device Management**

   - Register IoT devices under gateways
   - Authenticate devices using Merkle tree tokens
   - Combined registration and authentication in one view

3. **💾 IPFS Storage**

   - Upload sensor data to IPFS (mock implementation)
   - Retrieve stored data with integrity verification
   - JSON format validation for sensor data

4. **👤 User Management**

   - Register users (third entity in architecture)
   - Authenticate users
   - Query user registration status
   - Complete user lifecycle management

5. **📊 Performance Metrics**
   - View real-time system performance
   - Gas costs, execution time, transaction counts
   - Average metrics for all operations

## 🚀 How to Use

### Starting the System

1. **Start the Gateway Server:**

   ```bash
   cd backend
   node src/gateway.js
   ```

2. **Open the Dashboard:**
   - Open `frontend/index.html` in your browser
   - Or navigate to: `file:///d:/1.%20Projects/BTP/Project/frontend/index.html`

### Navigation

Use the top navigation bar to switch between sections:

- Click on any menu item (Gateway, Device, IPFS Storage, User Management, Metrics)
- The active section is highlighted
- All functionality is in one window - no separate pages needed

### Quick Testing

Each section includes **"Quick Test Values"** buttons:

- Click "Fill Test Data" to auto-populate forms
- Use these values for quick demonstrations
- All test values are pre-configured and working

## 📋 Test Workflow

### Complete Demo Flow:

1. **Register Gateway** (🏠 Gateway tab)

   - Address: `0x6b68694C1cEA79Bf8F7EA2a942Adb517657556Be`
   - Lat: `1234`, Lon: `5678`

2. **Register Device** (📱 Device tab)

   - Device: `0xF06E2F86722B5AD126f6a2331a69B14632391f4d`
   - Gateway: `0x6b68694C1cEA79Bf8F7EA2a942Adb517657556Be`
   - Device ID: `device001`
   - Location: `1234,5678`

3. **Authenticate Device** (📱 Device tab)

   - Same values as registration

4. **Store Data in IPFS** (💾 IPFS tab)

   - Device: `0xF06E2F86722B5AD126f6a2331a69B14632391f4d`
   - Click "Fill Test Data" for sample sensor JSON

5. **Register User** (👤 User tab)

   - Address: `0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199`
   - Name: `John Doe`
   - Email: `john@example.com`

6. **View Metrics** (📊 Metrics tab)
   - Click "Load Latest Metrics"
   - See all performance statistics

## 🎨 UI Features

### Responsive Design

- Clean, modern interface with card-based layout
- Color-coded results (green for success, red for errors)
- Loading spinners during API calls
- Disabled buttons prevent duplicate submissions

### Real-time Feedback

- Transaction hashes displayed for all blockchain operations
- Merkle tokens shown after registration
- Authentication status clearly indicated
- IPFS CIDs and data integrity checks

### Smart Forms

- Input validation (Ethereum addresses, JSON format)
- Helper text under each field
- Pre-filled test values
- Auto-clear forms after successful submission

## 🔧 Technical Details

### Files Structure

```
frontend/
  ├── index.html          # Unified dashboard (ALL pages consolidated)
  ├── main.js            # All JavaScript handlers (Gateway, Device, IPFS, User)
  ├── styles.css         # Unified styling
  ├── ipfs.html          # OLD - no longer needed
  ├── ipfs.js            # OLD - no longer needed
  ├── user.html          # OLD - no longer needed
  └── user.js            # OLD - no longer needed
```

**Note:** The old separate HTML files (`ipfs.html`, `user.html`) are now obsolete but kept for reference. All functionality is in `index.html`.

### API Endpoints Used

**Gateway:**

- `POST /gateway/register`

**Device:**

- `POST /device/register`
- `POST /device/authenticate`
- `POST /device/storeData`
- `POST /device/getData`

**User:**

- `POST /user/register`
- `POST /user/authenticate`
- `GET /user/info/:address`

**Metrics:**

- `GET /metrics/summary`

## 🎓 Examiner Demonstration

### Recommended Flow for Final Year Project Demo:

1. **Introduction (30 seconds)**

   - "This is a unified dashboard managing our 4-layer IoT authentication architecture"

2. **Layer 1: Gateway Registration (1 minute)**

   - Show gateway registration
   - Explain latitude/longitude for Haversine distance calculation
   - Display transaction hash on Sepolia testnet

3. **Layer 2: Device Management (2 minutes)**

   - Register device under gateway
   - Show Merkle tree token generation (4-level)
   - Authenticate device using the same token
   - Explain how token includes: deviceAddr + gatewayAddr + deviceId + deviceLoc

4. **Layer 3: IPFS Storage (2 minutes)**

   - Upload sensor data (JSON format)
   - Show IPFS CID generation
   - Retrieve data and verify integrity
   - Explain mock IPFS vs production IPFS

5. **Layer 4: User Management (1 minute)**

   - Register user (third entity)
   - Authenticate user
   - Query user info

6. **Performance Metrics (1 minute)**

   - Show average gas costs
   - Execution times
   - Transaction counts
   - Cost in ETH

7. **Q&A Preparation**
   - All data visible in real-time
   - Can demonstrate any feature instantly
   - Metrics prove system efficiency

## 🔐 Security Features

- **Merkle Tree Authentication:** 4-level cryptographic tokens
- **Smart Contract Access Control:** Only registered entities can interact
- **Data Integrity:** SHA-256 hashing for IPFS data verification
- **Blockchain Immutability:** All transactions on Ethereum Sepolia

## 📊 Current System Status

**Deployed Contract:** `0x8373af0847bE21cc58cF5914d7Dca19a084D8A46`

**Network:** Sepolia Testnet

**Backend:** Running on port 3001

**Three Entities Operational:**

- ✅ Gateway Registration & Management
- ✅ Device Registration & Authentication
- ✅ User Registration & Authentication

**Advanced Features:**

- ✅ Haversine formula for nearest gateway calculation
- ✅ Performance metrics tracking
- ✅ Mock IPFS with realistic CID generation

## 🎯 Advantages of Unified Dashboard

### Before (3 separate HTML files):

- ❌ Multiple browser tabs needed
- ❌ Confusing navigation between pages
- ❌ Inconsistent styling
- ❌ Harder to demonstrate flow

### After (Unified Dashboard):

- ✅ Single window for everything
- ✅ Smooth tab navigation
- ✅ Consistent user experience
- ✅ Perfect for demonstrations
- ✅ Professional appearance
- ✅ Easy to maintain

## 🚀 Next Steps (Optional Enhancements)

1. **Real IPFS Integration:** Replace mock with actual Infura IPFS
2. **Automatic Gateway Selection:** Activate Haversine-based nearest gateway
3. **Data Encryption:** Add encryption layer before IPFS upload
4. **MetaMask Integration:** Connect wallet for real transaction signing
5. **Mobile Responsive:** Optimize for phone/tablet viewing

---

**Dashboard created on:** December 6, 2024  
**All three layers implemented and tested successfully**  
**Ready for final year project demonstration**
