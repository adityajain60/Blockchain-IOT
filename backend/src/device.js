// device.js
// Simulates device registration and authentication requests to the gateway

const axios = require("axios");

const GATEWAY_URL = "http://localhost:3001"; // Change if needed

async function registerDevice(devAddress, gwAddress, deviceId, deviceLoc) {
  const res = await axios.post(`${GATEWAY_URL}/device/register`, {
    devAddress,
    gwAddress,
    deviceId,
    deviceLoc,
  });
  console.log("Register Device:", res.data);
}

async function authenticateDevice(devAddress, deviceId, deviceLoc) {
  const res = await axios.post(`${GATEWAY_URL}/device/authenticate`, {
    devAddress,
    deviceId,
    deviceLoc,
  });
  console.log("Authenticate Device:", res.data);
}

async function registerGateway(gwAddress, gatewayName, gatewayLoc) {
  const res = await axios.post(`${GATEWAY_URL}/gateway/register`, {
    gwAddress,
    lat: gatewayName,
    lon: gatewayLoc,
  });
  console.log("Register Gateway:", res.data);
}

async function storeData(devAddress, sensorData) {
  const res = await axios.post(`${GATEWAY_URL}/device/storeData`, {
    devAddress,
    sensorData,
  });
  console.log("Store Data:", res.data);
}

async function getData(devAddress) {
  const res = await axios.post(`${GATEWAY_URL}/device/getData`, {
    devAddress,
  });
  console.log("Retrieve Data:", res.data);
}

module.exports = {
  registerDevice,
  authenticateDevice,
  registerGateway,
  storeData,
  getData,
};

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === "register") {
    // node device.js register <devAddress> <gwAddress> <deviceId> <deviceLoc>
    const devAddress = args[1];
    const gwAddress = args[2];
    const deviceId = args[3];
    const deviceLoc = args.slice(4).join(" ");
    registerDevice(devAddress, gwAddress, deviceId, deviceLoc);
  } else if (args[0] === "auth") {
    // node device.js auth <devAddress> <deviceId> <deviceLoc>
    const devAddress = args[1];
    const deviceId = args[2];
    const deviceLoc = args.slice(3).join(" ");
    authenticateDevice(devAddress, deviceId, deviceLoc);
  } else if (args[0] === "registerGateway") {
    // node device.js registerGateway <gwAddress> <lat> <lon>
    registerGateway(args[1], args[2], args[3]);
  } else if (args[0] === "storeData") {
    // node device.js storeData <devAddress> <jsonData>
    const devAddress = args[1];
    const sensorData = JSON.parse(args[2]);
    storeData(devAddress, sensorData);
  } else if (args[0] === "getData") {
    // node device.js getData <devAddress>
    getData(args[1]);
  } else {
    console.log("Usage:");
    console.log(
      "  node device.js register <devAddress> <gwAddress> <deviceId> <deviceLoc>"
    );
    console.log("  node device.js auth <devAddress> <deviceId> <deviceLoc>");
    console.log("  node device.js registerGateway <gwAddress> <lat> <lon>");
    console.log(
      '  node device.js storeData <devAddress> \'{"temp":25,"humidity":60}\''
    );
    console.log("  node device.js getData <devAddress>");
  }
}
