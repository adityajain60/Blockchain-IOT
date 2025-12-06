const API_URL = "http://localhost:3001";

// Page Navigation
document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".nav-link");
  const pages = document.querySelectorAll(".page");

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetPage = link.dataset.page;

      // Update active nav link
      navLinks.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");

      // Show target page
      pages.forEach((p) => p.classList.remove("active"));
      document.getElementById(`${targetPage}-page`).classList.add("active");
    });
  });

  // Setup all form handlers
  setupGatewayForm();
  setupDeviceForm();
  setupAuthForm();
  setupIPFSForms();
  setupUserForms();
});

function setupGatewayForm() {
  const gatewayForm = document.getElementById("gateway-form");
  const gatewayResult = document.getElementById("gateway-result");

  gatewayForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submitBtn = gatewayForm.querySelector('button[type="submit"]');
    const btnText = submitBtn.querySelector(".btn-text");
    const spinner = submitBtn.querySelector(".spinner");

    // Get form data
    const gwAddress = document.getElementById("gw-address").value;
    const lat = parseInt(document.getElementById("gw-lat").value);
    const lon = parseInt(document.getElementById("gw-lon").value);

    // Disable button and show spinner
    submitBtn.disabled = true;
    btnText.textContent = "Registering...";
    spinner.style.display = "inline-block";
    gatewayResult.style.display = "none";

    try {
      const response = await fetch(`${API_URL}/gateway/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gwAddress, lat, lon }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        gatewayResult.className = "result success";
        gatewayResult.innerHTML = `
                <h4>Gateway Registered Successfully</h4>
                <p><strong>Transaction Hash:</strong> <code>${data.txHash}</code></p>
                <p>Gateway address <code>${gwAddress}</code> has been registered on the blockchain.</p>
            `;
        gatewayForm.reset();
      } else {
        throw new Error(data.error || "Registration failed");
      }
    } catch (error) {
      gatewayResult.className = "result error";
      gatewayResult.innerHTML = `
            <h4>Registration Failed</h4>
            <p>${error.message}</p>
        `;
    } finally {
      submitBtn.disabled = false;
      btnText.textContent = "Register Gateway";
      spinner.style.display = "none";
      gatewayResult.style.display = "block";
    }
  });
}

function setupDeviceForm() {
  const deviceForm = document.getElementById("device-form");
  const deviceResult = document.getElementById("device-result");

  deviceForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submitBtn = deviceForm.querySelector('button[type="submit"]');
    const btnText = submitBtn.querySelector(".btn-text");
    const spinner = submitBtn.querySelector(".spinner");

    // Get form data
    const devAddress = document.getElementById("dev-address").value;
    const gwAddress = document.getElementById("dev-gateway").value;
    const deviceId = document.getElementById("dev-id").value;
    const deviceLoc = document.getElementById("dev-location").value;

    // Disable button and show spinner
    submitBtn.disabled = true;
    btnText.textContent = "Registering...";
    spinner.style.display = "inline-block";
    deviceResult.style.display = "none";

    try {
      const response = await fetch(`${API_URL}/device/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ devAddress, gwAddress, deviceId, deviceLoc }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        deviceResult.className = "result success";
        deviceResult.innerHTML = `
                <h4>Device Registered Successfully</h4>
                <p><strong>Transaction Hash:</strong> <code>${data.txHash}</code></p>
                <p><strong>Registration Token:</strong> <code>${data.regToken}</code></p>
                <p>Device <code>${deviceId}</code> has been registered under gateway <code>${gwAddress}</code>.</p>
            `;
        deviceForm.reset();
      } else {
        throw new Error(data.error || "Registration failed");
      }
    } catch (error) {
      deviceResult.className = "result error";
      deviceResult.innerHTML = `
            <h4>Registration Failed</h4>
            <p>${error.message}</p>
        `;
    } finally {
      submitBtn.disabled = false;
      btnText.textContent = "Register Device";
      spinner.style.display = "none";
      deviceResult.style.display = "block";
    }
  });
}

function setupAuthForm() {
  const authForm = document.getElementById("auth-form");
  const authResult = document.getElementById("auth-result");

  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submitBtn = authForm.querySelector('button[type="submit"]');
    const btnText = submitBtn.querySelector(".btn-text");
    const spinner = submitBtn.querySelector(".spinner");

    // Get form data
    const devAddress = document.getElementById("auth-address").value;
    const deviceId = document.getElementById("auth-id").value;
    const deviceLoc = document.getElementById("auth-location").value;

    // Disable button and show spinner
    submitBtn.disabled = true;
    btnText.textContent = "Authenticating...";
    spinner.style.display = "inline-block";
    authResult.style.display = "none";

    try {
      const response = await fetch(`${API_URL}/device/authenticate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ devAddress, deviceId, deviceLoc }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        authResult.className = "result success";
        authResult.innerHTML = `
                <h4>Device Authenticated Successfully</h4>
                <p><strong>Transaction Hash:</strong> <code>${
                  data.txHash
                }</code></p>
                <p><strong>Authentication Status:</strong> ${
                  data.authenticated ? "Authenticated" : "Not Authenticated"
                }</p>
                <p>Device <code>${deviceId}</code> has been successfully authenticated.</p>
            `;
        authForm.reset();
      } else {
        throw new Error(data.error || "Authentication failed");
      }
    } catch (error) {
      authResult.className = "result error";
      authResult.innerHTML = `
            <h4>Authentication Failed</h4>
            <p>${error.message}</p>
        `;
    } finally {
      submitBtn.disabled = false;
      btnText.textContent = "Authenticate Device";
      spinner.style.display = "none";
      authResult.style.display = "block";
    }
  });
}

// IPFS Forms
function setupIPFSForms() {
  const storeForm = document.getElementById("store-form");
  const storeResult = document.getElementById("store-result");

  if (storeForm) {
    storeForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = storeForm.querySelector('button[type="submit"]');
      const btnText = submitBtn.querySelector(".btn-text");
      const spinner = submitBtn.querySelector(".spinner");

      const deviceAddress = document.getElementById("store-address").value;
      const sensorData = document.getElementById("sensor-data").value;

      submitBtn.disabled = true;
      btnText.textContent = "Uploading...";
      spinner.style.display = "inline-block";
      storeResult.style.display = "none";

      try {
        const data = JSON.parse(sensorData);
        const response = await fetch(`${API_URL}/device/storeData`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deviceAddress, data }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          storeResult.className = "result success";
          storeResult.innerHTML = `
                        <h4>Data Stored Successfully</h4>
                        <p><strong>IPFS CID:</strong> <code>${result.cid}</code></p>
                        <p><strong>Transaction Hash:</strong> <code>${result.txHash}</code></p>
                        <p><strong>Data Hash:</strong> <code>${result.dataHash}</code></p>
                    `;
        } else {
          throw new Error(result.error || "Storage failed");
        }
      } catch (error) {
        storeResult.className = "result error";
        storeResult.innerHTML = `<h4>Storage Failed</h4><p>${error.message}</p>`;
      } finally {
        submitBtn.disabled = false;
        btnText.textContent = "Upload to IPFS";
        spinner.style.display = "none";
        storeResult.style.display = "block";
      }
    });
  }

  const retrieveForm = document.getElementById("retrieve-form");
  const retrieveResult = document.getElementById("retrieve-result");

  if (retrieveForm) {
    retrieveForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = retrieveForm.querySelector('button[type="submit"]');
      const btnText = submitBtn.querySelector(".btn-text");
      const spinner = submitBtn.querySelector(".spinner");

      const deviceAddress = document.getElementById("retrieve-address").value;

      submitBtn.disabled = true;
      btnText.textContent = "Retrieving...";
      spinner.style.display = "inline-block";
      retrieveResult.style.display = "none";

      try {
        const response = await fetch(`${API_URL}/device/getData`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deviceAddress }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          retrieveResult.className = "result success";
          retrieveResult.innerHTML = `
                        <h4>Data Retrieved Successfully</h4>
                        <p><strong>IPFS CID:</strong> <code>${
                          result.cid
                        }</code></p>
                        <p><strong>Data:</strong></p>
                        <pre>${JSON.stringify(result.data, null, 2)}</pre>
                        <p><strong>Integrity:</strong> ${
                          result.integrityVerified ? "Verified" : "Failed"
                        }</p>
                    `;
        } else {
          throw new Error(result.error || "Retrieval failed");
        }
      } catch (error) {
        retrieveResult.className = "result error";
        retrieveResult.innerHTML = `<h4>Retrieval Failed</h4><p>${error.message}</p>`;
      } finally {
        submitBtn.disabled = false;
        btnText.textContent = "Retrieve from IPFS";
        spinner.style.display = "none";
        retrieveResult.style.display = "block";
      }
    });
  }
}

// User Forms
function setupUserForms() {
  // User Registration
  const userRegForm = document.getElementById("user-register-form");
  const userRegResult = document.getElementById("user-register-result");

  if (userRegForm) {
    userRegForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = userRegForm.querySelector('button[type="submit"]');
      const btnText = submitBtn.querySelector(".btn-text");
      const spinner = submitBtn.querySelector(".spinner");

      const userAddress = document.getElementById("user-address").value;
      const userName = document.getElementById("user-name").value;
      const userEmail = document.getElementById("user-email").value;

      submitBtn.disabled = true;
      btnText.textContent = "Registering...";
      spinner.style.display = "inline-block";
      userRegResult.style.display = "none";

      try {
        const response = await fetch(`${API_URL}/user/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userAddress, userName, userEmail }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          userRegResult.className = "result success";
          userRegResult.innerHTML = `
                        <h4>User Registered Successfully</h4>
                        <p><strong>Transaction Hash:</strong> <code>${data.txHash}</code></p>
                        <p><strong>Registration Token:</strong> <code>${data.regToken}</code></p>
                    `;
          userRegForm.reset();
        } else {
          throw new Error(data.error || "Registration failed");
        }
      } catch (error) {
        userRegResult.className = "result error";
        userRegResult.innerHTML = `<h4>Registration Failed</h4><p>${error.message}</p>`;
      } finally {
        submitBtn.disabled = false;
        btnText.textContent = "Register User";
        spinner.style.display = "none";
        userRegResult.style.display = "block";
      }
    });
  }

  // User Authentication
  const userAuthForm = document.getElementById("user-auth-form");
  const userAuthResult = document.getElementById("user-auth-result");

  if (userAuthForm) {
    userAuthForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = userAuthForm.querySelector('button[type="submit"]');
      const btnText = submitBtn.querySelector(".btn-text");
      const spinner = submitBtn.querySelector(".spinner");

      const userAddress = document.getElementById("auth-user-address").value;
      const userName = document.getElementById("auth-user-name").value;
      const userEmail = document.getElementById("auth-user-email").value;

      submitBtn.disabled = true;
      btnText.textContent = "Authenticating...";
      spinner.style.display = "inline-block";
      userAuthResult.style.display = "none";

      try {
        const response = await fetch(`${API_URL}/user/authenticate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userAddress, userName, userEmail }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          userAuthResult.className = "result success";
          userAuthResult.innerHTML = `
                        <h4>Authentication Complete</h4>
                        <p><strong>Transaction Hash:</strong> <code>${
                          data.txHash
                        }</code></p>
                        <p><strong>Status:</strong> ${
                          data.authenticated
                            ? "Authenticated"
                            : "Not Authenticated"
                        }</p>
                    `;
          userAuthForm.reset();
        } else {
          throw new Error(data.error || "Authentication failed");
        }
      } catch (error) {
        userAuthResult.className = "result error";
        userAuthResult.innerHTML = `<h4>Authentication Failed</h4><p>${error.message}</p>`;
      } finally {
        submitBtn.disabled = false;
        btnText.textContent = "Authenticate User";
        spinner.style.display = "none";
        userAuthResult.style.display = "block";
      }
    });
  }

  // User Info
  const userInfoForm = document.getElementById("user-info-form");
  const userInfoResult = document.getElementById("user-info-result");

  if (userInfoForm) {
    userInfoForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = userInfoForm.querySelector('button[type="submit"]');
      const btnText = submitBtn.querySelector(".btn-text");
      const spinner = submitBtn.querySelector(".spinner");

      const userAddress = document.getElementById("info-user-address").value;

      submitBtn.disabled = true;
      btnText.textContent = "Fetching...";
      spinner.style.display = "inline-block";
      userInfoResult.style.display = "none";

      try {
        const response = await fetch(`${API_URL}/user/info/${userAddress}`);
        const data = await response.json();

        if (response.ok && data.success) {
          userInfoResult.className = "result success";
          userInfoResult.innerHTML = `
                        <h4>User Information</h4>
                        <p><strong>Registered:</strong> ${
                          data.isRegistered ? "Yes" : "No"
                        }</p>
                        <p><strong>Authenticated:</strong> ${
                          data.isAuthenticated ? "Yes" : "No"
                        }</p>
                        <p><strong>Name:</strong> ${data.name || "N/A"}</p>
                        <p><strong>Token:</strong> <code>${
                          data.registrationToken || "N/A"
                        }</code></p>
                    `;
        } else {
          throw new Error(data.error || "Failed to get info");
        }
      } catch (error) {
        userInfoResult.className = "result error";
        userInfoResult.innerHTML = `<h4>Query Failed</h4><p>${error.message}</p>`;
      } finally {
        submitBtn.disabled = false;
        btnText.textContent = "Get Info";
        spinner.style.display = "none";
        userInfoResult.style.display = "block";
      }
    });
  }
}
