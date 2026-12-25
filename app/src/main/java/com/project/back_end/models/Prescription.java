package com.project.back_end.models;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "prescriptions")
public class Prescription {

    @Id
    private String id;

    @NotBlank(message = "Patient name is required")
    @Size(min = 2, max = 100)
    private String patientName;

    @NotNull(message = "Appointment ID is required")
    @Indexed
    private Long appointmentId;

    @NotBlank(message = "Medication name is required")
    @Size(min = 2, max = 150)
    private String medication;

    @NotBlank(message = "Dosage is required")
    @Size(max = 100)
    private String dosage;

    @Size(max = 1000, message = "Doctor notes cannot exceed 1000 characters")
    private String doctorNotes;

    @Min(value = 0, message = "Refill count cannot be negative")
    private Integer refillCount = 0;

    @Valid
    private Pharmacy pharmacy;

    private LocalDateTime issuedAt = LocalDateTime.now();

    public Prescription() {}

    public Prescription(String patientName, Long appointmentId, String medication, String dosage, String doctorNotes, Integer refillCount, Pharmacy pharmacy) {
        this.patientName = patientName;
        this.appointmentId = appointmentId;
        this.medication = medication;
        this.dosage = dosage;
        this.doctorNotes = doctorNotes;
        this.refillCount = refillCount;
        this.pharmacy = pharmacy;
    }

    // Embedded sub-document
    public static class Pharmacy {
        @NotBlank(message = "Pharmacy name is required")
        private String name;

        @NotBlank(message = "Pharmacy location is required")
        private String location;

        public Pharmacy() {}

        public Pharmacy(String name, String location) {
            this.name = name;
            this.location = location;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public Long getAppointmentId() { return appointmentId; }
    public void setAppointmentId(Long appointmentId) { this.appointmentId = appointmentId; }

    public String getMedication() { return medication; }
    public void setMedication(String medication) { this.medication = medication; }

    public String getDosage() { return dosage; }
    public void setDosage(String dosage) { this.dosage = dosage; }

    public String getDoctorNotes() { return doctorNotes; }
    public void setDoctorNotes(String doctorNotes) { this.doctorNotes = doctorNotes; }

    public Integer getRefillCount() { return refillCount; }
    public void setRefillCount(Integer refillCount) { this.refillCount = refillCount; }

    public Pharmacy getPharmacy() { return pharmacy; }
    public void setPharmacy(Pharmacy pharmacy) { this.pharmacy = pharmacy; }

    public LocalDateTime getIssuedAt() { return issuedAt; }
    public void setIssuedAt(LocalDateTime issuedAt) { this.issuedAt = issuedAt; }
}