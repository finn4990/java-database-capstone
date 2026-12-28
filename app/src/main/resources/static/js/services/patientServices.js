// patientServices.js
import { API_BASE_URL } from "../config/config.js";

const PATIENT_API = `${API_BASE_URL}/patient`;

// For creating a patient in db
export async function patientSignup(data) {
  try {
    const response = await fetch(`${PATIENT_API}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.message || "Signup failed");
    }
    return { success: true, message: result.message || "Registration successful" };
  } catch (error) {
    console.error("Error :: patientSignup ::", error);
    return { success: false, message: error.message || "Network error. Please try again later." };
  }
}

// For logging in patient
export async function patientLogin(data) {
  console.log("patientLogin ::", data);
  return await fetch(`${PATIENT_API}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });
}

// For getting patient data (name, id, etc.). Used in booking appointments
export async function getPatientData(token) {
  try {
    const response = await fetch(`${PATIENT_API}/${encodeURIComponent(token)}`);
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    return data.patient ?? null;
  } catch (error) {
    console.error("Error fetching patient details:", error);
    return null;
  }
}

// Backend API for fetching patient record (Doctor Dashboard) and Appointments (Patient Dashboard)
export async function getPatientAppointments(id, token, user) {
  try {
    const response = await fetch(
      `${PATIENT_API}/${encodeURIComponent(id)}/${encodeURIComponent(user)}/${encodeURIComponent(token)}`
    );
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    console.log(data.appointments);
    return data.appointments ?? [];
  } catch (error) {
    console.error("Error fetching patient details:", error);
    return null;
  }
}

export async function filterAppointments(condition, name, token) {
  try {
    const response = await fetch(
      `${PATIENT_API}/filter/${encodeURIComponent(condition)}/${encodeURIComponent(name)}/${encodeURIComponent(token)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (response.ok) {
      return await response.json();
    }

    console.error("Failed to filter appointments:", response.statusText);
    return { appointments: [] };
  } catch (error) {
    console.error("Error :: filterAppointments ::", error);
    alert("Something went wrong!");
    return { appointments: [] };
  }
}

export function patientLogout() {
  localStorage.removeItem("token");
  localStorage.removeItem("userRole");
}