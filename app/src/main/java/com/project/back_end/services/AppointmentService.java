package com.project.back_end.services;

import com.project.back_end.DTO.AppointmentDTO;
import com.project.back_end.models.Appointment;
import com.project.back_end.models.Doctor;
import com.project.back_end.models.Patient;
import com.project.back_end.repo.AppointmentRepository;
import com.project.back_end.repo.DoctorRepository;
import com.project.back_end.repo.PatientRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class AppointmentService {

    private static final Logger log = LoggerFactory.getLogger(AppointmentService.class);

    private final AppointmentRepository appointmentRepository;
    private final com.project.back_end.services.Service sharedService;
    private final TokenService tokenService;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            com.project.back_end.services.Service sharedService,
            TokenService tokenService,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository
    ) {
        this.appointmentRepository = appointmentRepository;
        this.sharedService = sharedService;
        this.tokenService = tokenService;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    @Transactional
    public int bookAppointment(Appointment appointment) {
        try {
            appointmentRepository.save(appointment);
            return 1;
        } catch (Exception ex) {
            log.error("Error booking appointment", ex);
            return 0;
        }
    }

    @Transactional
    public ResponseEntity> updateAppointment(Appointment appointment) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (appointment.getId() == null) {
                response.put("message", "Appointment ID is required.");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            var existingOpt = appointmentRepository.findById(appointment.getId());
            if (existingOpt.isEmpty()) {
                response.put("message", "Appointment not found.");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            Appointment existing = existingOpt.get();
            Long requestedPatientId = appointment.getPatient() != null ? appointment.getPatient().getId() : null;
            Long existingPatientId = existing.getPatient() != null ? existing.getPatient().getId() : null;

            if (requestedPatientId != null && !Objects.equals(existingPatientId, requestedPatientId)) {
                response.put("message", "Patient ID does not match the appointment owner.");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            }

            Doctor doctor = appointment.getDoctor() != null ? appointment.getDoctor() : existing.getDoctor();
            int validation = sharedService.validateAppointment(doctor.getId(), appointment.getAppointmentTime());
            if (validation == -1) {
                response.put("message", "Doctor not found.");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            if (validation == 0) {
                response.put("message", "Selected appointment slot is not available.");
                return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
            }

            existing.setDoctor(doctor);
            existing.setAppointmentTime(appointment.getAppointmentTime());
            if (appointment.getStatus() != null) {
                existing.setStatus(appointment.getStatus());
            }

            Appointment updated = appointmentRepository.save(existing);
            response.put("message", "Appointment updated successfully.");
            response.put("appointment", updated);
            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            log.error("Error updating appointment", ex);
            response.put("message", "Failed to update appointment.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @Transactional
    public ResponseEntity> cancelAppointment(Long id, String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            var existingOpt = appointmentRepository.findById(id);
            if (existingOpt.isEmpty()) {
                response.put("message", "Appointment not found.");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            Appointment existing = existingOpt.get();
            String email = tokenService.extractEmail(token);
            Patient patient = patientRepository.findByEmail(email);

            if (patient == null || existing.getPatient() == null || !Objects.equals(existing.getPatient().getId(), patient.getId())) {
                response.put("message", "You are not authorized to cancel this appointment.");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            }

            appointmentRepository.delete(existing);
            response.put("message", "Appointment cancelled successfully.");
            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            log.error("Error cancelling appointment id={}", id, ex);
            response.put("message", "Failed to cancel appointment.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getAppointments(Long doctorId, LocalDate date, String patientName) {
        LocalDateTime start = date.atStartOfDay();
        LocalDateTime end = date.atTime(LocalTime.MAX);

        List<Appointment> appointments;
        if (patientName == null || patientName.isBlank() || "null".equalsIgnoreCase(patientName)) {
            appointments = appointmentRepository.findByDoctorIdAndAppointmentTimeBetween(doctorId, start, end);
        } else {
            appointments = appointmentRepository.findByDoctorIdAndPatient_NameContainingIgnoreCaseAndAppointmentTimeBetween(
                    doctorId, patientName, start, end
            );
        }

        List<AppointmentDTO> dtos = appointments.stream()
                .map(app -> new AppointmentDTO(
                        app.getId(),
                        app.getDoctor() != null ? app.getDoctor().getId() : null,
                        app.getDoctor() != null ? app.getDoctor().getName() : null,
                        app.getPatient() != null ? app.getPatient().getId() : null,
                        app.getPatient() != null ? app.getPatient().getName() : null,
                        app.getPatient() != null ? app.getPatient().getEmail() : null,
                        app.getPatient() != null ? app.getPatient().getPhone() : null,
                        app.getPatient() != null ? app.getPatient().getAddress() : null,
                        app.getAppointmentTime(),
                        app.getStatus()
                ))
                .toList();

        Map<String, Object> result = new HashMap<>();
        result.put("appointments", dtos);
        return result;
    }

    @Transactional
    public ResponseEntity> changeStatus(int status, long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (!appointmentRepository.existsById(id)) {
                response.put("message", "Appointment not found.");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            appointmentRepository.updateStatus(status, id);
            response.put("message", "Appointment status updated.");
            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            log.error("Error updating appointment status id={}", id, ex);
            response.put("message", "Failed to update appointment status.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
