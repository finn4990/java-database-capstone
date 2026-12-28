// doctorServices.js
import { API_BASE_URL } from "../config/config.js";

const DOCTOR_API = `${API_BASE_URL}/doctor`;

export async function getDoctors() {
  try {
    const response = await fetch(DOCTOR_API, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch doctors: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return Array.isArray(data.doctors) ? data.doctors : [];
  } catch (error) {
    console.error("Error :: getDoctors ::", error);
    return [];
  }
}

export async function deleteDoctor(id, token) {
  try {
    const response = await fetch(`${DOCTOR_API}/${encodeURIComponent(id)}/${encodeURIComponent(token)}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      }
    });

    const data = await response.json();
    return {
      success: response.ok,
      message: data.message || (response.ok ? "Doctor deleted successfully" : "Failed to delete doctor")
    };
  } catch (error) {
    console.error("Error :: deleteDoctor ::", error);
    return {
      success: false,
      message: "Network error. Please try again later."
    };
  }
}

export async function saveDoctor(doctor, token) {
  try {
    const response = await fetch(`${DOCTOR_API}/${encodeURIComponent(token)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(doctor)
    });

    const data = await response.json();
    return {
      success: response.ok,
      message: data.message || (response.ok ? "Doctor saved successfully" : "Failed to save doctor")
    };
  } catch (error) {
    console.error("Error :: saveDoctor ::", error);
    return {
      success: false,
      message: "Network error. Please try again later."
    };
  }
}

export async function filterDoctors(name, time, specialty) {
  try {
    const safeName = encodeURIComponent(name || "all");
    const safeTime = encodeURIComponent(time || "all");
    const safeSpecialty = encodeURIComponent(specialty || "all");

    const response = await fetch(`${DOCTOR_API}/filter/${safeName}/${safeTime}/${safeSpecialty}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      console.error("Failed to filter doctors:", response.statusText);
      return { doctors: [] };
    }

    const data = await response.json();
    return {
      doctors: Array.isArray(data.doctors) ? data.doctors : []
    };
  } catch (error) {
    console.error("Error :: filterDoctors ::", error);
    alert("Something went wrong while filtering doctors!");
    return { doctors: [] };
  }
}