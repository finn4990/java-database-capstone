package com.project.back_end.controllers;

import com.project.back_end.DTO.Login;
import com.project.back_end.models.Doctor;
import com.project.back_end.services.DoctorService;
import com.project.back_end.services.Service;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("${api.path}doctor")
public class DoctorController {

    private final DoctorService doctorService;
    private final Service service;

    public DoctorController(DoctorService doctorService, Service service) {
        this.doctorService = doctorService;
        this.service = service;
    }

    @GetMapping("/availability/{user}/{doctorId}/{date}/{token}")
    public ResponseEntity<Map<String, Object>> getDoctorAvailability(
            @PathVariable String user,
            @PathVariable Long doctorId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @PathVariable String token
    ) {
        ResponseEntity<Map<String, Object>> tokenCheck = service.validateToken(token, user);
        if (!tokenCheck.getStatusCode().is2xxSuccessful()) {
            return tokenCheck;
        }

        List<String> availableSlots = doctorService.getDoctorAvailability(doctorId, date);
        Map<String, Object> response = new HashMap<>();
        response.put("doctorId", doctorId);
        response.put("date", date);
        response.put("availableTimes", availableSlots);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getDoctor() {
        Map<String, Object> response = new HashMap<>();
        response.put("doctors", doctorService.getDoctors());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{token}")
    public ResponseEntity<Map<String, Object>> saveDoctor(
            @Valid @RequestBody Doctor doctor,
            @PathVariable String token
    ) {
        ResponseEntity<Map<String, Object>> tokenCheck = service.validateToken(token, "admin");
        if (!tokenCheck.getStatusCode().is2xxSuccessful()) {
            return tokenCheck;
        }

        Map<String, Object> response = new HashMap<>();
        int result = doctorService.saveDoctor(doctor);
        return switch (result) {
            case 1 -> {
                response.put("message", "Doctor registered successfully.");
                yield ResponseEntity.status(HttpStatus.CREATED).body(response);
            }
            case -1 -> {
                response.put("message", "A doctor with this email already exists.");
                yield ResponseEntity.status(HttpStatus.CONFLICT).body(response);
            }
            default -> {
                response.put("message", "Failed to save doctor.");
                yield ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
        };
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> doctorLogin(@Valid @RequestBody Login login) {
        return doctorService.validateDoctor(login);
    }

    @PutMapping("/{token}")
    public ResponseEntity<Map<String, Object>> updateDoctor(
            @Valid @RequestBody Doctor doctor,
            @PathVariable String token
    ) {
        ResponseEntity<Map<String, Object>> tokenCheck = service.validateToken(token, "admin");
        if (!tokenCheck.getStatusCode().is2xxSuccessful()) {
            return tokenCheck;
        }

        Map<String, Object> response = new HashMap<>();
        int result = doctorService.updateDoctor(doctor);
        return switch (result) {
            case 1 -> {
                response.put("message", "Doctor updated successfully.");
                yield ResponseEntity.ok(response);
            }
            case -1 -> {
                response.put("message", "Doctor not found.");
                yield ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            default -> {
                response.put("message", "Failed to update doctor.");
                yield ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
        };
    }

    @DeleteMapping("/{id}/{token}")
    public ResponseEntity<Map<String, Object>> deleteDoctor(
            @PathVariable long id,
            @PathVariable String token
    ) {
        ResponseEntity<Map<String, Object>> tokenCheck = service.validateToken(token, "admin");
        if (!tokenCheck.getStatusCode().is2xxSuccessful()) {
            return tokenCheck;
        }

        Map<String, Object> response = new HashMap<>();
        int result = doctorService.deleteDoctor(id);
        return switch (result) {
            case 1 -> {
                response.put("message", "Doctor deleted successfully.");
                yield ResponseEntity.ok(response);
            }
            case -1 -> {
                response.put("message", "Doctor not found.");
                yield ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            default -> {
                response.put("message", "Failed to delete doctor.");
                yield ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
        };
    }

    @GetMapping("/filter/{name}/{time}/{speciality}")
    public ResponseEntity<Map<String, Object>> filter(
            @PathVariable String name,
            @PathVariable String time,
            @PathVariable String speciality
    ) {
        return ResponseEntity.ok(service.filterDoctor(name, speciality, time));
    }
}
