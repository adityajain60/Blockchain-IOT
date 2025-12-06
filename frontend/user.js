// user.js
// Frontend JavaScript for user management

const API_URL = "http://localhost:3001";

// Fill test data for user registration
function fillUserRegForm() {
  document.getElementById("userAddress").value =
    "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199";
  document.getElementById("userName").value = "Alice Johnson";
  document.getElementById("userEmail").value = "alice@example.com";
}

// Fill test data for user authentication
function fillUserAuthForm() {
  document.getElementById("authUserAddress").value =
    "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199";
  document.getElementById("authUserName").value = "Alice Johnson";
  document.getElementById("authUserEmail").value = "alice@example.com";
}

// User Registration Form Handler
document
  .getElementById("userRegisterForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const resultDiv = document.getElementById("userRegResult");
    resultDiv.innerHTML = "<p>⏳ Registering user...</p>";

    const userAddress = document.getElementById("userAddress").value;
    const userName = document.getElementById("userName").value;
    const userEmail = document.getElementById("userEmail").value;

    try {
      const response = await fetch(`${API_URL}/user/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userAddress, userName, userEmail }),
      });

      const data = await response.json();

      if (data.success) {
        resultDiv.innerHTML = `
                <p class="success">✅ User Registered Successfully!</p>
                <p><strong>Transaction Hash:</strong> ${data.txHash}</p>
                <p><strong>Registration Token:</strong> ${data.regToken}</p>
                <p><strong>Gas Used:</strong> ${data.gasUsed}</p>
                <p><strong>User Name:</strong> ${userName}</p>
            `;
      } else {
        resultDiv.innerHTML = `<p class="error">❌ Error: ${data.error}</p>`;
      }
    } catch (error) {
      resultDiv.innerHTML = `<p class="error">❌ Error: ${error.message}</p>`;
    }
  });

// User Authentication Form Handler
document
  .getElementById("userAuthForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const resultDiv = document.getElementById("userAuthResult");
    resultDiv.innerHTML = "<p>⏳ Authenticating user...</p>";

    const userAddress = document.getElementById("authUserAddress").value;
    const userName = document.getElementById("authUserName").value;
    const userEmail = document.getElementById("authUserEmail").value;

    try {
      const response = await fetch(`${API_URL}/user/authenticate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userAddress, userName, userEmail }),
      });

      const data = await response.json();

      if (data.success) {
        resultDiv.innerHTML = `
                <p class="success">✅ User Authentication ${
                  data.authenticated ? "Successful" : "Failed"
                }!</p>
                <p><strong>Transaction Hash:</strong> ${data.txHash}</p>
                <p><strong>Authenticated:</strong> ${
                  data.authenticated ? "Yes ✓" : "No ✗"
                }</p>
                <p><strong>User Name:</strong> ${data.userName}</p>
                <p><strong>Gas Used:</strong> ${data.gasUsed}</p>
            `;
      } else {
        resultDiv.innerHTML = `<p class="error">❌ Error: ${data.error}</p>`;
      }
    } catch (error) {
      resultDiv.innerHTML = `<p class="error">❌ Error: ${error.message}</p>`;
    }
  });

// User Info Form Handler
document
  .getElementById("userInfoForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const resultDiv = document.getElementById("userInfoResult");
    resultDiv.innerHTML = "<p>⏳ Fetching user info...</p>";

    const userAddress = document.getElementById("infoUserAddress").value;

    try {
      const response = await fetch(`${API_URL}/user/info/${userAddress}`);
      const data = await response.json();

      if (data.success) {
        resultDiv.innerHTML = `
                <p class="success">✅ User Information Retrieved!</p>
                <p><strong>Address:</strong> ${userAddress}</p>
                <p><strong>Registered:</strong> ${
                  data.isRegistered ? "Yes ✓" : "No ✗"
                }</p>
                <p><strong>Authenticated:</strong> ${
                  data.isAuthenticated ? "Yes ✓" : "No ✗"
                }</p>
                <p><strong>User Name:</strong> ${data.userName || "N/A"}</p>
            `;
      } else {
        resultDiv.innerHTML = `<p class="error">❌ Error: ${data.error}</p>`;
      }
    } catch (error) {
      resultDiv.innerHTML = `<p class="error">❌ Error: ${error.message}</p>`;
    }
  });

// Get Performance Metrics
async function getMetrics() {
  const resultDiv = document.getElementById("metricsResult");
  resultDiv.innerHTML = "<p>⏳ Fetching metrics...</p>";

  try {
    const response = await fetch(`${API_URL}/metrics/summary`);
    const data = await response.json();

    if (data.success) {
      let metricsHTML =
        '<p class="success">✅ Performance Metrics Retrieved!</p>';
      metricsHTML +=
        '<div style="text-align: left; max-width: 600px; margin: 0 auto;">';

      if (Object.keys(data.metrics).length === 0) {
        metricsHTML += "<p>No metrics recorded yet.</p>";
      } else {
        for (const [operation, metrics] of Object.entries(data.metrics)) {
          metricsHTML += `
                        <div style="border: 1px solid #ddd; padding: 10px; margin: 10px 0; border-radius: 5px;">
                            <h4 style="margin: 0 0 10px 0;">📌 ${operation}</h4>
                            <p style="margin: 5px 0;"><strong>Average Duration:</strong> ${metrics.avgDuration}</p>
                            <p style="margin: 5px 0;"><strong>Average Gas Used:</strong> ${metrics.avgGasUsed}</p>
                            <p style="margin: 5px 0;"><strong>Total Transactions:</strong> ${metrics.totalTransactions}</p>
                        </div>
                    `;
        }
      }

      metricsHTML += "</div>";
      resultDiv.innerHTML = metricsHTML;
    } else {
      resultDiv.innerHTML = `<p class="error">❌ Error: ${data.error}</p>`;
    }
  } catch (error) {
    resultDiv.innerHTML = `<p class="error">❌ Error: ${error.message}</p>`;
  }
}
