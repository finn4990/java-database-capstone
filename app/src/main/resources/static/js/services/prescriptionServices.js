// prescriptionServices.js
import { API_BASE_URL } from "../config/config.js";

const PRESCRIPTION_API = `${API_BASE_URL}/prescription`;

export async function savePrescription(prescription, token) {
  try {
    const response = await fetch(`${PRESCRIPTION_API}/${encodeURIComponent(token)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(prescription)
    });

    const result = await response.json().catch(() => ({}));
    return {
      success: response.ok,
      message: result.message || (response.ok ? "Prescription saved successfully" : "Failed to save prescription")
    };
  } catch (error) {
    console.error("Error :: savePrescription ::", error);
    return {
      success: false,
      message: error.message || "Network error. Please try again later."
    };
  }
}

export async function getPrescription(appointmentId, token) {
  try {
    const response = await fetch(
      `${PRESCRIPTION_API}/${encodeURIComponent(appointmentId)}/${encodeURIComponent(token)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Failed to fetch prescription:", errorData);
      throw new Error(errorData.message || "Unable to fetch prescription");
    }

    const result = await response.json();
    console.log(result);
    return result;
  } catch (error) {
    console.error("Error :: getPrescription ::", error);
    throw error;
  }
}