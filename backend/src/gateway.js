// gateway.js
// Express server exposing endpoints for gateway/device registration and authentication

const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { contract } = require("./contractClient");
const { deviceRegRoot } = require("./merkle");

const app = express();
app.use(cors());
app.use(express.json());

// Register Gateway (admin only)
app.post("/gateway/register", async (req, res) => {
  const { gwAddress, lat, lon } = req.body;
  try {
    // Ensure lat/lon are numbers
    const latNum = Number(lat);
    const lonNum = Number(lon);
    const tx = await contract.registerGateway(gwAddress, latNum, lonNum);
    await tx.wait();
    res.json({ success: true, txHash: tx.hash });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Register Device
app.post("/device/register", async (req, res) => {
  const { devAddress, gwAddress, deviceId, deviceLoc } = req.body;
  try {
    const { ROOT } = deviceRegRoot({
      deviceEOA: devAddress,
      gatewayEOA: gwAddress,
      deviceId,
      deviceLoc,
    });
    const tx = await contract.registerDevice(devAddress, gwAddress, ROOT);
    await tx.wait();
    res.json({ success: true, txHash: tx.hash, regToken: ROOT });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Authenticate Device
app.post("/device/authenticate", async (req, res) => {
  const { devAddress, deviceId, deviceLoc } = req.body;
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
    await tx.wait();
    res.json({
      success: true,
      txHash: tx.hash,
      authenticated: await contract
        .devices(devAddress)
        .then((d) => d.isAuthenticated),
    });
  } catch (err) {
    console.error("/device/authenticate error:", err);
    res.status(400).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Gateway server running on port ${PORT}`);
});
