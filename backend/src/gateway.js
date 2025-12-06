// gateway.js
// Express server exposing endpoints for gateway/device registration and authentication

const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { contract } = require("./contractClient");
const { deviceRegRoot, userRegRoot } = require("./merkle");
const { uploadToIPFS, retrieveFromIPFS } = require("./ipfsClient");
const { findNearestGateway } = require("./haversine");
const metrics = require("./performanceMetrics");

const app = express();
app.use(cors());
app.use(express.json());

// Register Gateway (admin only)
app.post("/gateway/register", async (req, res) => {
  const { gwAddress, lat, lon } = req.body;
  const startTime = metrics.startTimer();
  try {
    // Ensure lat/lon are numbers
    const latNum = Number(lat);
    const lonNum = Number(lon);
    const tx = await contract.registerGateway(gwAddress, latNum, lonNum);
    const receipt = await tx.wait();

    const duration = metrics.endTimer(startTime);
    metrics.record("gatewayRegistration", {
      duration,
      gasUsed: receipt.gasUsed,
      gasPrice: receipt.gasPrice,
      txHash: tx.hash,
    });

    res.json({
      success: true,
      txHash: tx.hash,
      gasUsed: receipt.gasUsed.toString(),
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all registered gateways
app.get("/gateway/list", async (req, res) => {
  try {
    // This would normally query all gateways from contract events
    // For now, return empty array - you'd need to track gateway addresses
    res.json({ success: true, gateways: [] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Register Device (with optional auto-gateway selection)
app.post("/device/register", async (req, res) => {
  const { devAddress, gwAddress, deviceId, deviceLoc, deviceLat, deviceLon } =
    req.body;
  const startTime = metrics.startTimer();
  try {
    let selectedGateway = gwAddress;
    let distance = null;

    // If device coordinates provided and no gateway specified, find nearest
    if (!gwAddress && deviceLat !== undefined && deviceLon !== undefined) {
      // Get all registered gateways (would need to track in production)
      // For now, require manual gateway specification
      throw new Error(
        "Automatic gateway selection requires gateway list. Please specify gwAddress."
      );
    }

    const { ROOT } = deviceRegRoot({
      deviceEOA: devAddress,
      gatewayEOA: selectedGateway,
      deviceId,
      deviceLoc,
    });
    const tx = await contract.registerDevice(devAddress, selectedGateway, ROOT);
    const receipt = await tx.wait();

    const duration = metrics.endTimer(startTime);
    metrics.record("deviceRegistration", {
      duration,
      gasUsed: receipt.gasUsed,
      gasPrice: receipt.gasPrice,
      txHash: tx.hash,
    });

    res.json({
      success: true,
      txHash: tx.hash,
      regToken: ROOT,
      gateway: selectedGateway,
      distance: distance,
      gasUsed: receipt.gasUsed.toString(),
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Authenticate Device
app.post("/device/authenticate", async (req, res) => {
  const { devAddress, deviceId, deviceLoc } = req.body;
  const startTime = metrics.startTimer();
  console.log("/device/authenticate body:", req.body);
  try {
    if (
      !devAddress ||
      typeof devAddress !== "string" ||
      !devAddress.startsWith("0x")
    ) {
      throw new Error("Invalid devAddress: " + devAddress);
    }
    // Get gateway address from contract
    const device = await contract.devices(devAddress);
    const gwAddress = device.gateway;
    if (
      !gwAddress ||
      gwAddress === "0x0000000000000000000000000000000000000000"
    ) {
      throw new Error("Device not registered to a gateway");
    }
    const { ROOT } = deviceRegRoot({
      deviceEOA: devAddress,
      gatewayEOA: gwAddress,
      deviceId,
      deviceLoc,
    });
    const tx = await contract.authenticateDevice(devAddress, ROOT);
    const receipt = await tx.wait();

    const duration = metrics.endTimer(startTime);
    metrics.record("deviceAuthentication", {
      duration,
      gasUsed: receipt.gasUsed,
      gasPrice: receipt.gasPrice,
      txHash: tx.hash,
    });

    res.json({
      success: true,
      txHash: tx.hash,
      authenticated: await contract
        .devices(devAddress)
        .then((d) => d.isAuthenticated),
      gasUsed: receipt.gasUsed.toString(),
    });
  } catch (err) {
    console.error("/device/authenticate error:", err);
    res.status(400).json({ error: err.message });
  }
});

/**
 * Store device data on IPFS and save CID on blockchain
 */
app.post("/device/storeData", async (req, res) => {
  const startTime = metrics.startTimer();
  try {
    const { devAddress, sensorData } = req.body;

    // Validate input
    if (!devAddress || !sensorData) {
      return res.status(400).json({
        success: false,
        error: "Missing devAddress or sensorData",
      });
    }

    // Check if device is authenticated
    const device = await contract.devices(devAddress);
    if (!device.isAuthenticated) {
      return res.status(403).json({
        success: false,
        error: "Device not authenticated. Authenticate first.",
      });
    }

    // Upload data to IPFS
    const ipfsStart = metrics.startTimer();
    const { cid, hash, size } = await uploadToIPFS(sensorData);
    const ipfsDuration = metrics.endTimer(ipfsStart);

    metrics.record("ipfsStorage", { duration: ipfsDuration });

    // Store CID on blockchain
    const tx = await contract.storeCID(devAddress, cid);
    const receipt = await tx.wait();

    const duration = metrics.endTimer(startTime);
    metrics.record("ipfsStorage", {
      duration,
      gasUsed: receipt.gasUsed,
      gasPrice: receipt.gasPrice,
      txHash: tx.hash,
    });

    res.json({
      success: true,
      cid,
      dataHash: hash,
      dataSize: size,
      gasUsed: receipt.gasUsed.toString(),
      txHash: tx.hash,
      message: "Data stored on IPFS and CID saved on blockchain",
    });
  } catch (error) {
    console.error("Error storing data:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * Retrieve device data from IPFS using blockchain CID
 */
app.post("/device/getData", async (req, res) => {
  const startTime = metrics.startTimer();
  try {
    const { devAddress } = req.body;

    if (!devAddress) {
      return res.status(400).json({
        success: false,
        error: "Missing devAddress",
      });
    }

    // Get CID from blockchain
    const cid = await contract.getCID(devAddress);

    if (!cid || cid === "") {
      return res.status(404).json({
        success: false,
        error: "No data found for this device",
      });
    }

    // Retrieve data from IPFS
    const ipfsData = await retrieveFromIPFS(cid);

    const duration = metrics.endTimer(startTime);
    metrics.record("ipfsRetrieval", { duration });

    res.json({
      success: true,
      cid,
      data: ipfsData.data,
      hash: ipfsData.hash,
      timestamp: ipfsData.timestamp,
      retrievalTime: `${duration}ms`,
      message: "Data retrieved successfully",
    });
  } catch (error) {
    console.error("Error retrieving data:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// ==================== USER MANAGEMENT ENDPOINTS ====================

/**
 * Register a new user
 */
app.post("/user/register", async (req, res) => {
  const { userAddress, userName, userEmail } = req.body;
  const startTime = metrics.startTimer();
  try {
    if (!userAddress || !userName || !userEmail) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: userAddress, userName, userEmail",
      });
    }

    // Generate user registration token using Merkle tree
    const { ROOT } = userRegRoot({
      userEOA: userAddress,
      userName,
      userEmail,
    });

    // Register user on blockchain
    const tx = await contract.registerUser(userAddress, ROOT, userName);
    const receipt = await tx.wait();

    const duration = metrics.endTimer(startTime);
    metrics.record("userRegistration", {
      duration,
      gasUsed: receipt.gasUsed,
      gasPrice: receipt.gasPrice,
      txHash: tx.hash,
    });

    res.json({
      success: true,
      txHash: tx.hash,
      regToken: ROOT,
      gasUsed: receipt.gasUsed.toString(),
      message: "User registered successfully",
    });
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * Authenticate a user
 */
app.post("/user/authenticate", async (req, res) => {
  const { userAddress, userName, userEmail } = req.body;
  const startTime = metrics.startTimer();
  try {
    if (!userAddress || !userName || !userEmail) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: userAddress, userName, userEmail",
      });
    }

    // Regenerate token for authentication
    const { ROOT } = userRegRoot({
      userEOA: userAddress,
      userName,
      userEmail,
    });

    // Authenticate user on blockchain
    const tx = await contract.authenticateUser(userAddress, ROOT);
    const receipt = await tx.wait();

    const duration = metrics.endTimer(startTime);
    metrics.record("userAuthentication", {
      duration,
      gasUsed: receipt.gasUsed,
      gasPrice: receipt.gasPrice,
      txHash: tx.hash,
    });

    // Get authentication status
    const userInfo = await contract.getUserInfo(userAddress);

    res.json({
      success: true,
      txHash: tx.hash,
      authenticated: userInfo[1], // isAuthenticated
      userName: userInfo[2],
      gasUsed: receipt.gasUsed.toString(),
      message: "User authentication successful",
    });
  } catch (error) {
    console.error("Error authenticating user:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * Get user information
 */
app.get("/user/info/:userAddress", async (req, res) => {
  try {
    const { userAddress } = req.params;

    if (!userAddress) {
      return res.status(400).json({
        success: false,
        error: "Missing userAddress",
      });
    }

    const userInfo = await contract.getUserInfo(userAddress);

    res.json({
      success: true,
      isRegistered: userInfo[0],
      isAuthenticated: userInfo[1],
      userName: userInfo[2],
    });
  } catch (error) {
    console.error("Error getting user info:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * Get performance metrics summary
 */
app.get("/metrics/summary", (req, res) => {
  try {
    const summary = metrics.getSummary();
    res.json({
      success: true,
      metrics: summary,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Gateway server running on port ${PORT}`);
});
