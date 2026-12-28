// appointmentRecordService.js
import { API_BASE_URL } from "../config/config.js";

const APPOINTMENT_API = `${API_BASE_URL}/appointments`;

// This is for the doctor to get all the patient appointments
export async function getAllAppointments(date, patientName, token) {
  const response = await fetch(
    `${APPOINTMENT_API}/${encodeURIComponent(date)}/${encodeURIComponent(patientName)}/${encodeURIComponent(token)}`
  );
  if (!response.ok) {
    throw new Error("Failed to fetch appointments");
  }

  return await response.json();
}

export async function bookAppointment(appointment, token) {
  try {
    const response = await fetch(`${APPOINTMENT_API}/${encodeURIComponent(token)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(appointment)
    });

    const data = await response.json().catch(() => ({}));
    return {
      success: response.ok,
      message: data.message || (response.ok ? "Appointment booked successfully" : "Something went wrong")
    };
  } catch (error) {
    console.error("Error while booking appointment:", error);
    return {
      success: false,
      message: "Network error. Please try again later."
    };
  }
}

export async function updateAppointment(appointment, token) {
  try {
    const response = await fetch(`${APPOINTMENT_API}/${encodeURIComponent(token)}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(appointment)
    });

    const data = await response.json().catch(() => ({}));
    return {
      success: response.ok,
      message: data.message || (response.ok ? "Appointment updated successfully" : "Something went wrong")
    };
  } catch (error) {
    console.error("Error while updating appointment:", error);
    return {
      success: false,
      message: "Network error. Please try again later."
    };
  }
}

export async function cancelAppointment(appointmentId, token) {
  try {
    const response = await fetch(
      `${APPOINTMENT_API}/${encodeURIComponent(appointmentId)}/${encodeURIComponent(token)}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    const data = await response.json().catch(() => ({}));
    return {
      success: response.ok,
      message: data.message || (response.ok ? "Appointment cancelled successfully" : "Failed to cancel appointment")
    };
  } catch (error) {
    console.error("Error while cancelling appointment:", error);
    return {
      success: false,
      message: "Network error. Please try again later."
    };
  }
}