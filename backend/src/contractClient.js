// contractClient.js
// Connects to deployed IoTRegistrationAuthentication contract using ethers.js

const { ethers } = require("ethers");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

console.log("Contract Address:", process.env.CONTRACT_ADDRESS);
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const contractAddress = process.env.CONTRACT_ADDRESS;
const abi =
  require("../../artifacts/contracts/IoTRegistrationAuthentication.sol/IoTRegistrationAuthentication.json").abi;

const contract = new ethers.Contract(contractAddress, abi, wallet);

// Diagnostic: print available functions in ABI
const frags = contract.interface.fragments.filter((f) => f.type === "function");
console.log("Contract Functions:");
for (const f of frags) console.log(" -", f.format());
console.log(
  "Has registerDevice?",
  typeof contract.registerDevice === "function"
);

module.exports = { contract, provider, wallet };
