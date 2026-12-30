// doctorDashboard.js
import { getAllAppointments } from "./services/appointmentRecordService.js";
import { createPatientRow } from "./components/patientRows.js";

function formatTodayISO() {
  return new Date().toISOString().split("T")[0];
}

function renderMessageRow(tableBody, message) {
  tableBody.innerHTML = "";
  const tr = document.createElement("tr");
  const td = document.createElement("td");
  td.colSpan = 5;
  td.className = "noPatientRecord";
  td.textContent = message;
  tr.appendChild(td);
  tableBody.appendChild(tr);
}

const tableBody = document.getElementById("patientTableBody");
let selectedDate = formatTodayISO();
const token = localStorage.getItem("token");
let patientName = "null";

const searchBar = document.getElementById("searchBar");
if (searchBar) {
  searchBar.addEventListener("input", () => {
    const value = searchBar.value.trim();
    patientName = value.length > 0 ? value : "null";
    loadAppointments();
  });
}

const todayBtn = document.querySelector(".today-btn") || document.getElementById("todayBtn");
if (todayBtn) {
  todayBtn.addEventListener("click", () => {
    selectedDate = formatTodayISO();
    const datePicker = document.querySelector(".date-picker") || document.getElementById("datePicker");
    if (datePicker) {
      datePicker.value = selectedDate;
    }
    loadAppointments();
  });
}

const datePicker = document.querySelector(".date-picker") || document.getElementById("datePicker");
if (datePicker) {
  datePicker.value = selectedDate;
  datePicker.addEventListener("change", () => {
    selectedDate = datePicker.value || formatTodayISO();
    loadAppointments();
  });
}

export async function loadAppointments() {
  if (!tableBody) return;

  try {
    const response = await getAllAppointments(selectedDate, patientName, token);
    const appointments = Array.isArray(response)
      ? response
      : Array.isArray(response?.appointments)
        ? response.appointments
        : [];

    tableBody.innerHTML = "";

    if (appointments.length === 0) {
      renderMessageRow(tableBody, "No Appointments found for today.");
      return;
    }

    const fragment = document.createDocumentFragment();

    appointments.forEach((appointment) => {
      const patient = appointment.patient || {
        id: appointment.patientId ?? appointment.id,
        name: appointment.patientName ?? "",
        phone: appointment.patientPhone ?? "",
        email: appointment.patientEmail ?? ""
      };

      const row = createPatientRow(patient, appointment.id, appointment.doctorId);
      fragment.appendChild(row);
    });

    tableBody.appendChild(fragment);
  } catch (error) {
    console.error("Error :: loadAppointments ::", error);
    renderMessageRow(tableBody, "Error loading appointments. Try again later.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const dateInput = document.querySelector(".date-picker") || document.getElementById("datePicker");
  if (dateInput && !dateInput.value) {
    dateInput.value = selectedDate;
  }

  if (typeof renderContent === "function") {
    renderContent();
  }

  loadAppointments();
});