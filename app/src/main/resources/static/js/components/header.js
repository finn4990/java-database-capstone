// header.js
// Classic (non-module) script: logout functions must be global for inline onclick handlers.

function renderHeader() {
  const headerDiv = document.getElementById("header");
  if (!headerDiv) return;

  const logo = `
    <div class="logo-link">
      <img src="/assets/images/logo/logo.png" alt="Hospital CMS Logo" class="logo-img">
      <span class="logo-title">Hospital CMS</span>
    </div>`;

  // The role selection page starts a new session choice: logo only, no role
  const path = window.location.pathname;
  if (path === "/" || path === "/index.html") {
    localStorage.removeItem("userRole");
    headerDiv.innerHTML = `<header class="header">${logo}</header>`;
    return;
  }

  const role = localStorage.getItem("userRole");
  const token = localStorage.getItem("token");

  if (["loggedPatient", "admin", "doctor"].includes(role) && !token) {
    localStorage.removeItem("userRole");
    alert("Session expired or invalid login. Please log in again.");
    window.location.href = "/";
    return;
  }

  // Buttons with only an id get their click handler from the page module
  const navByRole = {
    admin: `
      <button type="button" id="addDocBtn" class="adminBtn">Add Doctor</button>
      <a href="#" onclick="logout(); return false;">Logout</a>`,
    doctor: `
      <button type="button" class="adminBtn" onclick="selectRole('doctor')">Home</button>
      <a href="#" onclick="logout(); return false;">Logout</a>`,
    patient: `
      <button type="button" id="patientLogin" class="adminBtn">Login</button>
      <button type="button" id="patientSignup" class="adminBtn">Sign Up</button>`,
    loggedPatient: `
      <button type="button" class="adminBtn" onclick="window.location.href='/pages/loggedPatientDashboard.html'">Home</button>
      <button type="button" class="adminBtn" onclick="window.location.href='/pages/patientAppointments.html'">Appointments</button>
      <a href="#" onclick="logoutPatient(); return false;">Logout</a>`
  };

  headerDiv.innerHTML = `<header class="header">${logo}<nav>${navByRole[role] || ""}</nav></header>`;
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("userRole");
  window.location.href = "/";
}

function logoutPatient() {
  localStorage.removeItem("token");
  localStorage.setItem("userRole", "patient");
  window.location.href = "/pages/patientDashboard.html";
}

renderHeader();
