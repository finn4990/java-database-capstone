package com.project.back_end.services;

import com.project.back_end.DTO.Login;
import com.project.back_end.models.Admin;
import com.project.back_end.models.Appointment;
import com.project.back_end.models.Doctor;
import com.project.back_end.models.Patient;
import com.project.back_end.repo.AdminRepository;
import com.project.back_end.repo.AppointmentRepository;
import com.project.back_end.repo.DoctorRepository;
import com.project.back_end.repo.PatientRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@org.springframework.stereotype.Service
public class Service {

    private static final Logger log = LoggerFactory.getLogger(Service.class);
    private static final DateTimeFormatter SLOT_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    private final TokenService tokenService;
    private final AdminRepository adminRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorService doctorService;
    private final PatientService patientService;

    public Service(
            TokenService tokenService,
            AdminRepository adminRepository,
            DoctorRepository doctorRepository,
            PatientRepository patientRepository,
            AppointmentRepository appointmentRepository,
            DoctorService doctorService,
            PatientService patientService
    ) {
        this.tokenService = tokenService;
        this.adminRepository = adminRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorService = doctorService;
        this.patientService = patientService;
    }

    public ResponseEntity<Map<String, Object>> validateToken(String token, String role) {
        Map<String, Object> response = new HashMap<>();
        boolean valid = tokenService.validateToken(token, role);
        if (!valid) {
            response.put("error", "Invalid or expired token.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
        response.put("valid", true);
        if ("doctor".equalsIgnoreCase(role)) {
            Doctor doctor = doctorRepository.findByEmail(tokenService.extractEmail(token));
            response.put("doctorId", doctor.getId());
        }
        return ResponseEntity.ok(response);
    }

    public ResponseEntity<Map<String, Object>> validateAdmin(Admin receivedAdmin) {
        Map<String, Object> response = new HashMap<>();
        try {
            Admin admin = adminRepository.findByUsername(receivedAdmin.getUsername());
            if (admin == null || !Objects.equals(admin.getPassword(), receivedAdmin.getPassword())) {
                response.put("message", "Invalid admin credentials.");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            String token = tokenService.generateToken(admin.getUsername());
            response.put("token", token);
            response.put("role", "admin");
            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            log.error("Error validating admin login", ex);
            response.put("message", "Internal server error during admin login.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    public Map<String, Object> filterDoctor(String name, String specialty, String time) {
        boolean hasName = name != null && !name.isBlank() && !"null".equalsIgnoreCase(name) && !"all".equalsIgnoreCase(name);
        boolean hasSpecialty = specialty != null && !specialty.isBlank() && !"null".equalsIgnoreCase(specialty) && !"all".equalsIgnoreCase(specialty);
        boolean hasTime = time != null && !time.isBlank() && !"null".equalsIgnoreCase(time) && !"all".equalsIgnoreCase(time);

        if (hasName && hasSpecialty && hasTime) {
            return doctorService.filterDoctorsByNameSpecilityandTime(name, specialty, time);
        }
        if (hasName && hasSpecialty) {
            return doctorService.filterDoctorByNameAndSpecility(name, specialty);
        }
        if (hasName && hasTime) {
            return doctorService.filterDoctorByNameAndTime(name, time);
        }
        if (hasSpecialty && hasTime) {
            return doctorService.filterDoctorByTimeAndSpecility(specialty, time);
        }
        if (hasName) {
            return doctorService.findDoctorByName(name);
        }
        if (hasSpecialty) {
            return doctorService.filterDoctorBySpecility(specialty);
        }
        if (hasTime) {
            return doctorService.filterDoctorByTime(time);
        }

        Map<String, Object> allDoctors = new HashMap<>();
        allDoctors.put("doctors", doctorService.getDoctors());
        return allDoctors;
    }

    public int validateAppointment(Long doctorId, LocalDateTime appointmentTime) {
        Optional<Doctor> doctorOpt = doctorRepository.findById(doctorId);
        if (doctorOpt.isEmpty()) {
            return -1;
        }

        Doctor doctor = doctorOpt.get();
        List<String> availableSlots = doctor.getAvailableTimes();
        if (availableSlots == null || appointmentTime == null) {
            return 0;
        }

        String requestedSlot = appointmentTime.toLocalTime().format(SLOT_FORMATTER);
        boolean matchesSlot = availableSlots.stream()
                .anyMatch(slot -> slot != null && slot.trim().startsWith(requestedSlot));
        if (!matchesSlot) {
            return 0;
        }

        LocalDate date = appointmentTime.toLocalDate();
        List<Appointment> booked = appointmentRepository.findByDoctorIdAndAppointmentTimeBetween(
                doctorId, date.atStartOfDay(), date.atTime(LocalTime.MAX)
        );
        boolean alreadyBooked = booked.stream()
                .anyMatch(app -> appointmentTime.equals(app.getAppointmentTime()));

        return alreadyBooked ? 0 : 1;
    }

    public boolean validatePatient(Patient patient) {
        Patient existing = patientRepository.findByEmailOrPhone(patient.getEmail(), patient.getPhone());
        return existing == null;
    }

    public ResponseEntity<Map<String, Object>> validatePatientLogin(Login login) {
        Map<String, Object> response = new HashMap<>();
        try {
            Patient patient = patientRepository.findByEmail(login.getEmail());
            if (patient == null || !Objects.equals(patient.getPassword(), login.getPassword())) {
                response.put("message", "Invalid email or password.");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            String token = tokenService.generateToken(patient.getEmail());
            response.put("token", token);
            response.put("role", "patient");
            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            log.error("Error validating patient login", ex);
            response.put("message", "Internal server error during patient login.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    public ResponseEntity<Map<String, Object>> filterPatient(String condition, String name, String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            String email = tokenService.extractEmail(token);
            Patient patient = patientRepository.findByEmail(email);
            if (patient == null) {
                response.put("message", "Patient not found.");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            boolean hasCondition = condition != null && !condition.isBlank() && !"null".equalsIgnoreCase(condition) && !"all".equalsIgnoreCase(condition);
            boolean hasName = name != null && !name.isBlank() && !"null".equalsIgnoreCase(name) && !"all".equalsIgnoreCase(name);

            if (hasCondition && hasName) {
                return patientService.filterByDoctorAndCondition(condition, name, patient.getId());
            }
            if (hasCondition) {
                return patientService.filterByCondition(condition, patient.getId());
            }
            if (hasName) {
                return patientService.filterByDoctor(name, patient.getId());
            }
            return patientService.getPatientAppointment(patient.getId());
        } catch (Exception ex) {
            log.error("Error filtering patient appointments", ex);
            response.put("message", "Unable to filter patient appointments.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
