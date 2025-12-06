const API_URL = "http://localhost:3001";

// Test values
const TEST_ADDRESS = "0xF06E2F86722B5AD126f6a2331a69B14632391f4d";
const TEST_DATA = {
  temperature: 25.5,
  humidity: 60,
  pressure: 1013.25,
  timestamp: new Date().toISOString(),
  location: "Room 101, Building A",
};

function fillStoreForm() {
  document.getElementById("store-address").value = TEST_ADDRESS;
  document.getElementById("sensor-data").value = JSON.stringify(
    TEST_DATA,
    null,
    2
  );
}

function fillRetrieveForm() {
  document.getElementById("retrieve-address").value = TEST_ADDRESS;
}

// Store Data
document.getElementById("store-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const devAddress = document.getElementById("store-address").value;
  const sensorDataText = document.getElementById("sensor-data").value;
  const resultDiv = document.getElementById("store-result");

  resultDiv.innerHTML =
    '<div class="loading">⏳ Uploading to IPFS and storing on blockchain...</div>';

  try {
    // Parse JSON
    const sensorData = JSON.parse(sensorDataText);

    const response = await fetch(`${API_URL}/device/storeData`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ devAddress, sensorData }),
    });

    const data = await response.json();

    if (data.success) {
      resultDiv.innerHTML = `
        <div class="success">
          <h3>✅ Data Stored Successfully!</h3>
          <p><strong>IPFS CID:</strong> <code>${data.cid}</code></p>
          <p><strong>Data Hash:</strong> <code>${data.dataHash}</code></p>
          <p><strong>Data Size:</strong> ${data.dataSize} bytes</p>
          <p><strong>Transaction Hash:</strong> <a href="https://sepolia.etherscan.io/tx/${
            data.txHash
          }" target="_blank">${data.txHash.substring(0, 20)}...</a></p>
          <p><small>CID saved on blockchain. Data stored on IPFS.</small></p>
        </div>
      `;
    } else {
      resultDiv.innerHTML = `<div class="error">❌ Error: ${data.error}</div>`;
    }
  } catch (error) {
    resultDiv.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
  }
});

// Retrieve Data
document
  .getElementById("retrieve-form")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const devAddress = document.getElementById("retrieve-address").value;
    const resultDiv = document.getElementById("retrieve-result");

    resultDiv.innerHTML =
      '<div class="loading">⏳ Retrieving from blockchain and IPFS...</div>';

    try {
      const response = await fetch(`${API_URL}/device/getData`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ devAddress }),
      });

      const result = await response.json();

      if (result.success) {
        resultDiv.innerHTML = `
        <div class="success">
          <h3>✅ Data Retrieved Successfully!</h3>
          <p><strong>IPFS CID:</strong> <code>${result.cid}</code></p>
          <p><strong>Data Hash:</strong> <code>${result.hash}</code></p>
          <p><strong>Timestamp:</strong> ${result.timestamp}</p>
          <h4>Sensor Data:</h4>
          <pre>${JSON.stringify(result.data, null, 2)}</pre>
          <p><small>✓ Data integrity verified</small></p>
        </div>
      `;
      } else {
        resultDiv.innerHTML = `<div class="error">❌ Error: ${result.error}</div>`;
      }
    } catch (error) {
      resultDiv.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
    }
  });
