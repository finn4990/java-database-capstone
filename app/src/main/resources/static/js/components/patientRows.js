// patientRows.js
export function createPatientRow(patient, appointmentId, doctorId) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
      <td class="patient-id"></td>
      <td></td>
      <td></td>
      <td></td>
      <td><img src="/assets/images/addPrescriptionIcon/addPrescription.png" alt="Add prescription" class="prescription-btn"></td>
    `;

  // textContent: patients choose these values at signup, so never insert them as HTML
  [patient.id, patient.name, patient.phone, patient.email].forEach((value, i) => {
    tr.children[i].textContent = value ?? "";
  });

  tr.querySelector(".patient-id").addEventListener("click", () => {
    window.location.href = `/pages/patientRecord.html?${new URLSearchParams({ id: patient.id, doctorId })}`;
  });

  tr.querySelector(".prescription-btn").addEventListener("click", () => {
    window.location.href = `/pages/addPrescription.html?${new URLSearchParams({ appointmentId, patientName: patient.name })}`;
  });

  return tr;
}
