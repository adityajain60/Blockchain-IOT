// merkle.js
// Merkle root/token generation for device registration/authentication

// ...existing code...

const { keccak256, getAddress } = require("ethers");

function hashAddr(addr) {
  const a = getAddress(addr);
  return keccak256(Buffer.from(a.slice(2), "hex"));
}

function hashStr(s) {
  return keccak256(Buffer.from(s, "utf8"));
}

function deviceRegRoot({ deviceEOA, gatewayEOA, deviceId, deviceLoc }) {
  const L1 = hashAddr(deviceEOA);
  const L2 = hashAddr(gatewayEOA);
  const L3 = hashStr(deviceId);
  const L4 = hashStr(deviceLoc);

  const A = keccak256(
    Buffer.concat([
      Buffer.from(L1.slice(2), "hex"),
      Buffer.from(L2.slice(2), "hex"),
    ])
  );
  const B = keccak256(
    Buffer.concat([
      Buffer.from(L3.slice(2), "hex"),
      Buffer.from(L4.slice(2), "hex"),
    ])
  );
  const ROOT = keccak256(
    Buffer.concat([
      Buffer.from(A.slice(2), "hex"),
      Buffer.from(B.slice(2), "hex"),
    ])
  );
  return { ROOT, devIdHash: L3, devLocHash: L4 };
}

function userRegRoot({ userEOA, userName, userEmail }) {
  const L1 = hashAddr(userEOA);
  const L2 = hashStr(userName);
  const L3 = hashStr(userEmail);
  const L4 = hashStr(Date.now().toString()); // Timestamp for uniqueness

  const A = keccak256(
    Buffer.concat([
      Buffer.from(L1.slice(2), "hex"),
      Buffer.from(L2.slice(2), "hex"),
    ])
  );
  const B = keccak256(
    Buffer.concat([
      Buffer.from(L3.slice(2), "hex"),
      Buffer.from(L4.slice(2), "hex"),
    ])
  );
  const ROOT = keccak256(
    Buffer.concat([
      Buffer.from(A.slice(2), "hex"),
      Buffer.from(B.slice(2), "hex"),
    ])
  );
  return { ROOT, userNameHash: L2, userEmailHash: L3 };
}

module.exports = { deviceRegRoot, userRegRoot, hashAddr, hashStr };
