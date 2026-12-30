// doctorCard.js
import { deleteDoctor } from "../services/doctorServices.js";
import { getPatientData } from "../services/patientServices.js";

export function createDoctorCard(doctor) {
  const card = document.createElement("div");
  card.classList.add("doctor-card");

  const info = document.createElement("div");
  info.classList.add("doctor-info");

  const name = document.createElement("h3");
  name.textContent = doctor.name;
  info.appendChild(name);

  const availableTimes = doctor.availableTimes || [];
  [
    `Specialty: ${doctor.specialty}`,
    `Email: ${doctor.email}`,
    `Available: ${availableTimes.join(", ") || "None"}`
  ].forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    info.appendChild(p);
  });

  const actions = document.createElement("div");
  actions.classList.add("card-actions");

  const role = localStorage.getItem("userRole");
  if (role === "admin") {
    actions.appendChild(createButton("Delete", () => handleDelete(doctor, card)));
  } else if (role === "patient") {
    actions.appendChild(createButton("Book Now", () => alert("Please log in before booking an appointment.")));
  } else if (role === "loggedPatient") {
    actions.appendChild(createButton("Book Now", (event) => handleBooking(event, doctor)));
  }

  card.append(info, actions);
  return card;
}

function createButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

async function handleDelete(doctor, card) {
  // The backend also removes the doctor's appointments
  if (!confirm(`Delete ${doctor.name} and all their appointments?`)) return;

  const { success, message } = await deleteDoctor(doctor.id, localStorage.getItem("token"));
  alert(message);
  if (success) card.remove();
}

async function handleBooking(event, doctor) {
  const token = localStorage.getItem("token");
  const patient = token ? await getPatientData(token) : null;
  if (!patient) {
    alert("Session expired. Please log in again.");
    logoutPatient();
    return;
  }

  // Loaded on demand: loggedPatient.js binds page listeners when evaluated,
  // so a static import would run it on the admin and patient dashboards too.
  const { showBookingOverlay } = await import("../loggedPatient.js");
  showBookingOverlay(event, doctor, patient);
}
