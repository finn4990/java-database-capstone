// adminDashboard.js
import { getDoctors, saveDoctor, filterDoctors } from "./services/doctorServices.js";
import { openModal } from "./components/modals.js";
import { createDoctorCard } from "./components/doctorCard.js";

document.addEventListener("DOMContentLoaded", () => {
  loadDoctorCards();

  const addDoctorBtn = document.getElementById("addDocBtn") || document.getElementById("addDoctorBtn");
  if (addDoctorBtn) {
    addDoctorBtn.addEventListener("click", () => {
      openModal("addDoctor");
    });
  }

  const searchBar = document.getElementById("searchBar");
  const filterTime = document.getElementById("filterTime");
  const filterSpecialty = document.getElementById("filterSpecialty");

  if (searchBar) {
    searchBar.addEventListener("input", filterDoctorsOnChange);
  }
  if (filterTime) {
    filterTime.addEventListener("change", filterDoctorsOnChange);
  }
  if (filterSpecialty) {
    filterSpecialty.addEventListener("change", filterDoctorsOnChange);
  }
});

export async function loadDoctorCards() {
  try {
    const doctors = await getDoctors();
    renderDoctorCards(doctors);
  } catch (error) {
    console.error("Failed to load doctor cards:", error);
  }
}

export function renderDoctorCards(doctors) {
  const contentDiv = document.getElementById("content");
  if (!contentDiv) return;

  contentDiv.innerHTML = "";

  if (!Array.isArray(doctors) || doctors.length === 0) {
    contentDiv.innerHTML = "<p class=\"noPatientRecord\">No doctors found.</p>";
    return;
  }

  doctors.forEach((doctor) => {
    const card = createDoctorCard(doctor);
    contentDiv.appendChild(card);
  });
}

export async function filterDoctorsOnChange() {
  const contentDiv = document.getElementById("content");
  if (!contentDiv) return;

  const searchValue = document.getElementById("searchBar")?.value.trim() || "";
  const timeValue = document.getElementById("filterTime")?.value || "";
  const specialtyValue = document.getElementById("filterSpecialty")?.value || "";

  const name = searchValue.length > 0 ? searchValue : null;
  const time = timeValue.length > 0 ? timeValue : null;
  const specialty = specialtyValue.length > 0 ? specialtyValue : null;

  try {
    const response = await filterDoctors(name, time, specialty);
    const doctors = Array.isArray(response?.doctors) ? response.doctors : [];

    if (doctors.length > 0) {
      renderDoctorCards(doctors);
    } else {
      contentDiv.innerHTML = "<p>No doctors found with the given filters.</p>";
    }
  } catch (error) {
    console.error("Failed to filter doctors:", error);
    alert("An error occurred while filtering doctors.");
  }
}

window.adminAddDoctor = async function adminAddDoctor() {
  const fullName = document.getElementById("doctorName")?.value.trim() || document.getElementById("name")?.value.trim() || "";
  const email = document.getElementById("doctorEmail")?.value.trim() || document.getElementById("email")?.value.trim() || "";
  const phone = document.getElementById("doctorPhone")?.value.trim() || document.getElementById("phone")?.value.trim() || "";
  const password = document.getElementById("doctorPassword")?.value || document.getElementById("password")?.value || "";
  const specialization =
    document.getElementById("doctorSpecialty")?.value ||
    document.getElementById("specialization")?.value ||
    "";

  const checkedSlots = Array.from(
    document.querySelectorAll('#modal input[type="checkbox"]:checked, .checkbox-group input[type="checkbox"]:checked')
  ).map((checkbox) => checkbox.value);

  const token = localStorage.getItem("token");
  if (!token) {
    alert("Authentication token not found. Please log in again.");
    return;
  }

  const doctor = {
    fullName,
    name: fullName,
    email,
    phone,
    password,
    specialization,
    availableTimes: checkedSlots
  };

  try {
    const { success, message } = await saveDoctor(doctor, token);
    if (success) {
      alert(message || "Doctor added successfully.");
      const modal = document.getElementById("modal");
      if (modal) {
        modal.style.display = "none";
      }
      window.location.reload();
    } else {
      alert(message || "Failed to add doctor.");
    }
  } catch (error) {
    console.error("Error :: adminAddDoctor ::", error);
    alert("An unexpected error occurred while saving the doctor.");
  }
};