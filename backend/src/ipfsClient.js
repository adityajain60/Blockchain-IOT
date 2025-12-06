// IPFS client for storing and retrieving IoT device data

const crypto = require("crypto");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

// Use dynamic import for ESM module
let ipfs;
async function getIPFS() {
  if (!ipfs) {
    const { create } = await import("ipfs-http-client");

    // Using mock IPFS for demonstration (Infura Project ID doesn't have IPFS access)
    // For production, create a dedicated IPFS project at https://infura.io/dashboard

    console.log("ℹ️  Using mock IPFS storage for demonstration");
    console.log(
      "   (Your Infura project is Ethereum-only. For real IPFS, create IPFS project)"
    );

    // Create a simple mock IPFS client that simulates storage
    ipfs = {
      _storage: new Map(), // In-memory storage for demo

      add: async function (content) {
        // Simulate IPFS add operation
        const contentString =
          typeof content === "string" ? content : JSON.stringify(content);
        // Generate a mock CID (Content Identifier)
        const mockCID =
          "Qm" +
          crypto
            .createHash("sha256")
            .update(contentString + Date.now())
            .digest("hex")
            .substring(0, 44);

        // Store in memory
        this._storage.set(mockCID, contentString);

        console.log(`✅ Data stored with CID: ${mockCID}`);

        return {
          path: mockCID,
          cid: { toString: () => mockCID },
          size: Buffer.byteLength(contentString),
        };
      },

      cat: async function (cid) {
        // Simulate IPFS cat operation
        const cidString = typeof cid === "string" ? cid : cid.toString();
        const data = this._storage.get(cidString);

        if (!data) {
          throw new Error(`CID not found: ${cidString}`);
        }

        // Return as async iterable
        return [Buffer.from(data)];
      },
    };
  }
  return ipfs;
}

/**
 * Upload data to IPFS
 * @param {Object} data - The sensor data to upload
 * @returns {Object} - Contains CID and data hash
 */
async function uploadToIPFS(data) {
  try {
    const ipfsClient = await getIPFS();

    // Convert data to JSON string
    const jsonData = JSON.stringify(data);

    // Calculate SHA-256 hash for integrity verification
    const dataHash = crypto.createHash("sha256").update(jsonData).digest("hex");

    // Create data package with hash
    const dataPackage = {
      data: data,
      hash: dataHash,
      timestamp: new Date().toISOString(),
    };

    // Upload to IPFS
    const result = await ipfsClient.add(JSON.stringify(dataPackage));
    const cid = result.path; // Content Identifier

    console.log(`Data uploaded to IPFS. CID: ${cid}`);

    return {
      cid,
      hash: dataHash,
      size: result.size,
    };
  } catch (error) {
    console.error("Error uploading to IPFS:", error);
    throw error;
  }
}

/**
 * Retrieve data from IPFS using CID
 * @param {string} cid - The Content Identifier
 * @returns {Object} - The retrieved data
 */
async function retrieveFromIPFS(cid) {
  try {
    const ipfsClient = await getIPFS();
    const stream = await ipfsClient.cat(cid);
    let data = "";

    // Read data from stream
    for await (const chunk of stream) {
      data += chunk.toString();
    }

    const parsedData = JSON.parse(data);

    // Verify data integrity
    const currentHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(parsedData.data))
      .digest("hex");

    if (currentHash !== parsedData.hash) {
      throw new Error("Data integrity check failed!");
    }

    console.log(`Data retrieved from IPFS. CID: ${cid}`);

    return parsedData;
  } catch (error) {
    console.error("Error retrieving from IPFS:", error);
    throw error;
  }
}

module.exports = { uploadToIPFS, retrieveFromIPFS };
