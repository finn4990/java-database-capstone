// index.js
import { openModal } from "../components/modals.js";
import { API_BASE_URL } from "../config/config.js";

const ADMIN_API = `${API_BASE_URL}/admin/login`;
const DOCTOR_API = `${API_BASE_URL}/doctor/login`;

window.onload = () => {
  const adminLoginBtn = document.getElementById("adminLogin");
  const doctorLoginBtn = document.getElementById("doctorLogin");

  if (adminLoginBtn) {
    adminLoginBtn.addEventListener("click", () => {
      openModal("adminLogin");
    });
  }

  if (doctorLoginBtn) {
    doctorLoginBtn.addEventListener("click", () => {
      openModal("doctorLogin");
    });
  }
};

window.adminLoginHandler = async function adminLoginHandler() {
  const usernameInput = document.getElementById("adminUsername") || document.getElementById("adminEmail");
  const passwordInput = document.getElementById("adminPassword");

  const credentials = {
    username: usernameInput ? usernameInput.value.trim() : "",
    email: usernameInput ? usernameInput.value.trim() : "",
    password: passwordInput ? passwordInput.value : ""
  };

  try {
    const response = await fetch(ADMIN_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(credentials)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.token) {
      alert(data.message || "Invalid admin credentials.");
      return;
    }

    localStorage.setItem("token", data.token);
    if (typeof selectRole === "function") {
      selectRole("admin");
    }
  } catch (error) {
    console.error("Error :: adminLoginHandler ::", error);
    alert("Unable to complete admin login. Please try again later.");
  }
};

window.doctorLoginHandler = async function doctorLoginHandler() {
  const emailInput = document.getElementById("doctorEmail");
  const passwordInput = document.getElementById("doctorPassword");

  const credentials = {
    email: emailInput ? emailInput.value.trim() : "",
    password: passwordInput ? passwordInput.value : ""
  };

  try {
    const response = await fetch(DOCTOR_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(credentials)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.token) {
      alert(data.message || "Invalid doctor credentials.");
      return;
    }

    localStorage.setItem("token", data.token);
    if (typeof selectRole === "function") {
      selectRole("doctor");
    }
  } catch (error) {
    console.error("Error :: doctorLoginHandler ::", error);
    alert("Unable to complete doctor login. Please try again later.");
  }
};