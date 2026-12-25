## MySQL Database Design

### Table: admin
* id: INT, Primary Key, Auto Increment
* full_name: VARCHAR(100), Not Null
* email: VARCHAR(150), Unique, Not Null — Used to log in to the Admin portal
* password_hash: VARCHAR(255), Not Null — Stored strictly as a secure hash (e.g., bcrypt/Argon2)
* is_active: BOOLEAN, Default TRUE — Allows disabling an Admin account without losing historical traceability
* created_at: TIMESTAMP, Default CURRENT_TIMESTAMP
* updated_at: TIMESTAMP, Default CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

> **Design Note:** Keeping admins in a separate table from `patients` and `doctors` simplifies privilege isolation (RBAC) and administrative access auditing.

### Table: clinic_locations
* id: INT, Primary Key, Auto Increment
* name: VARCHAR(120), Not Null — Name of the clinic branch/location
* address: VARCHAR(255), Not Null
* city: VARCHAR(100), Not Null
* phone: VARCHAR(30), Nullable
* is_active: BOOLEAN, Default TRUE — Allows closing a branch while preserving historical appointment records
* created_at: TIMESTAMP, Default CURRENT_TIMESTAMP

> **Design Note:** Modeling locations as a dedicated entity avoids data duplication across `doctors` and `appointments` and allows a multi-location clinic to scale cleanly.

### Table: patients
* id: INT, Primary Key, Auto Increment
* full_name: VARCHAR(100), Not Null
* email: VARCHAR(150), Unique, Not Null — Login credential and unique identifier for registration
* password_hash: VARCHAR(255), Not Null
* phone: VARCHAR(30), Nullable
* date_of_birth: DATE, Nullable — Helps doctors prepare for upcoming consultations
* is_active: BOOLEAN, Default TRUE
* deleted_at: TIMESTAMP, Nullable — **Soft delete** timestamp
* created_at: TIMESTAMP, Default CURRENT_TIMESTAMP
* updated_at: TIMESTAMP, Default CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

> **Design Note (Patient Deletion):** If a patient is deleted, their appointments are **not** cascade-deleted (`ON DELETE RESTRICT` on `appointments` and `payments`). Instead, *soft delete* (`is_active = FALSE`, `deleted_at = NOW()`) is used to preserve clinical and accounting history.

### Table: doctors

* id: INT, Primary Key, Auto Increment
* location_id: INT, Foreign Key → clinic_locations(id), Nullable, `ON DELETE SET NULL` — Primary clinic location assigned to the doctor
* full_name: VARCHAR(100), Not Null
* email: VARCHAR(150), Unique, Not Null — Used for login and notifications
* password_hash: VARCHAR(255), Not Null
* specialization: VARCHAR(120), Not Null — Editable by the doctor and visible in the public directory without logging in
* phone: VARCHAR(30), Nullable — Professional/clinic contact number
* consultation_fee: DECIMAL(10, 2), Not Null, Default 0.00 — Base fee for a 1-hour consultation
* is_active: BOOLEAN, Default TRUE — Deactivated doctors are excluded from the public listing
* deleted_at: TIMESTAMP, Nullable — **Soft delete** timestamp
* created_at: TIMESTAMP, Default CURRENT_TIMESTAMP
* updated_at: TIMESTAMP, Default CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

> **Design Note:** When an Admin removes a doctor's profile, the record is deactivated (*soft delete*), immediately revoking portal access while keeping past appointments and associated payments intact.

### Table: appointments
* id: INT, Primary Key, Auto Increment
* doctor_id: INT, Foreign Key → doctors(id), Not Null, `ON DELETE RESTRICT`
* patient_id: INT, Foreign Key → patients(id), Not Null, `ON DELETE RESTRICT`
* location_id: INT, Foreign Key → clinic_locations(id), Not Null, `ON DELETE RESTRICT`
* appointment_start: DATETIME, Not Null — Start of the booked time slot (e.g., 60-minute block)
* appointment_end: DATETIME, Not Null — End of the time slot (`CHECK appointment_end > appointment_start`)
* status: INT, Not Null, Default 0 — (0 = Scheduled, 1 = Completed, 2 = Cancelled, 3 = No-show)
* notes: TEXT, Nullable — Reason for visit or preparation notes visible to the doctor
* created_at: TIMESTAMP, Default CURRENT_TIMESTAMP
* updated_at: TIMESTAMP, Default CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

> **Design Notes:**
>
> * **Overlap Prevention:** `UNIQUE (doctor_id, appointment_start)` prevents a doctor from having two overlapping appointments in the same slot (including concurrent booking attempts).
>
> * **Permanent History:** Appointments are never physically deleted; they transition through `status` values so past history is retained indefinitely.
>
> * **Reporting Performance:** An index on `appointment_start` speeds up the Admin's monthly statistics stored procedure run via MySQL CLI.

### Table: payments
* id: INT, Primary Key, Auto Increment
* appointment_id: INT, Foreign Key → appointments(id), Not Null, `ON DELETE RESTRICT`
* patient_id: INT, Foreign Key → patients(id), Not Null, `ON DELETE RESTRICT`
* amount: DECIMAL(10, 2), Not Null — Transaction amount (`CHECK amount >= 0`)
* currency: CHAR(3), Not Null, Default 'EUR'
* payment_method: INT, Not Null — (0 = Card, 1 = Cash, 2 = Bank Transfer, 3 = Insurance)
* payment_status: INT, Not Null, Default 0 — (0 = Pending, 1 = Paid, 2 = Refunded, 3 = Failed)
* paid_at: DATETIME, Nullable — Populated only when the payment succeeds
* created_at: TIMESTAMP, Default CURRENT_TIMESTAMP

> **Design Note:** `ON DELETE RESTRICT` protects accounting traceability and prevents accidental loss of receipts or transactions tied to completed visits.

### Table: doctor_schedules
* id: INT, Primary Key, Auto Increment
* doctor_id: INT, Foreign Key → doctors(id), Not Null, `ON DELETE CASCADE`
* location_id: INT, Foreign Key → clinic_locations(id), Not Null, `ON DELETE CASCADE`
* day_of_week: TINYINT, Not Null — (1 = Monday ... 7 = Sunday)
* start_time: TIME, Not Null — Start of working shift
* end_time: TIME, Not Null — End of working shift (`CHECK end_time > start_time`)

> **Design Note:** Each doctor can define their own recurring weekly schedule so the portal only exposes genuinely bookable 1-hour slots to patients.

### Table: doctor_unavailability
* id: INT, Primary Key, Auto Increment
* doctor_id: INT, Foreign Key → doctors(id), Not Null, `ON DELETE CASCADE`
* start_datetime: DATETIME, Not Null — Start of vacation, leave, or ad-hoc block
* end_datetime: DATETIME, Not Null — End of block (`CHECK end_datetime > start_datetime`)
* reason: VARCHAR(255), Nullable — Internal reason (not visible to patients)

> **Design Note:** Directly supports the doctor's *"Mark your unavailability"* user story by automatically excluding blocked intervals from available patient slots.

### Table: prescriptions
* id: INT, Primary Key, Auto Increment
* appointment_id: INT, Foreign Key → appointments(id), Nullable, `ON DELETE SET NULL` — Can be tied to a specific appointment or exist independently (`NULL`, e.g., prescription renewal)
* doctor_id: INT, Foreign Key → doctors(id), Not Null, `ON DELETE RESTRICT`
* patient_id: INT, Foreign Key → patients(id), Not Null, `ON DELETE RESTRICT`
* medication: VARCHAR(255), Not Null — Drug name or active ingredient
* dosage: VARCHAR(255), Not Null — Dosage instructions
* instructions: TEXT, Nullable — Additional guidance for the patient
* issued_at: DATETIME, Not Null, Default CURRENT_TIMESTAMP

> **Design Note:** Making `appointment_id` *nullable* provides flexibility to support both prescriptions issued during an appointment and standalone prescriptions created independently by a doctor.

---

## MongoDB Collection Design

In a **polyglot persistence** architecture, MongoDB complements our relational MySQL database by storing flexible, semi-structured, or high-volume data that does not fit well into rigid tables—such as free-form doctor notes, optional patient feedback, prescription metadata, file attachments, and activity logs.

### Collection: prescriptions

```json
{
  "_id": "ObjectId('64abc123456')",
  "patientId": 102,
  "patientName": "John Smith",
  "doctorId": 14,
  "appointmentId": 51,
  "medication": "Paracetamol",
  "dosage": "500mg",
  "doctorNotes": "Take 1 tablet every 6 hours after meals. Drink plenty of water.",
  "refillCount": 2,
  "pharmacy": {
    "name": "Walgreens SF",
    "location": "Market Street",
    "phone": "+1-415-555-0198"
  },
  "attachments": [
    {
      "fileName": "prescription_signed_51.pdf",
      "fileUrl": "https://storage.smartclinic.example/rx/prescription_signed_51.pdf",
      "mimeType": "application/pdf",
      "uploadedAt": "2026-12-25T10:30:00Z"
    }
  ],
  "issuedAt": "2026-12-25T10:30:00Z"
}
```

> **Design Comments:**
> * **Hybrid Linking:** `appointmentId`, `patientId`, and `doctorId` reference the corresponding primary keys in MySQL, while `patientName` is denormalized for fast read operations.
> * **Standalone Prescriptions:** `appointmentId` can be `null` if a doctor issues a prescription renewal independently of an appointment.
> * **Nested Objects & Arrays:** Embedding `pharmacy` details and `attachments` (e.g., signed PDFs or lab scans) avoids extra joins and allows flexible metadata per prescription.
> * **Recommended Index:** `{ "patientId": 1, "issuedAt": -1 }` and `{ "appointmentId": 1 }`.

### Collection: feedback

```json
{
  "_id": "ObjectId('64def789012')",
  "patientId": 102,
  "doctorId": 14,
  "appointmentId": 51,
  "rating": 5,
  "comment": "Very clear explanation and punctual consultation.",
  "tags": ["punctual", "empathetic", "clear-explanation"],
  "isAnonymous": false,
  "optionalSurvey": {
    "waitingTimeMinutes": 5,
    "wouldRecommend": true
  },
  "submittedAt": "2026-12-25T14:15:00Z"
}
```

> **Design Comments:**
> * **Optional Fields:** Patient feedback is inherently optional; MongoDB lets documents omit `comment`, `tags`, or `optionalSurvey` cleanly without storing lots of `NULL` columns.
> * **Evolution Friendly:** New survey questions can be added inside `optionalSurvey` at any time without running costly SQL `ALTER TABLE` migrations.
> * **Recommended Index:** `{ "doctorId": 1, "submittedAt": -1 }` to quickly aggregate doctor ratings and recent reviews.

### Collection: logs

```json
{
  "_id": "ObjectId('64ghi345678')",
  "eventType": "PATIENT_CHECK_IN",
  "actorRole": "patient",
  "actorId": 102,
  "appointmentId": 51,
  "description": "Patient checked in at the reception kiosk.",
  "metadata": {
    "locationId": 3,
    "ipAddress": "192.168.1.24",
    "userAgent": "Mozilla/5.0",
    "channel": "portal_web"
  },
  "timestamp": "2026-12-25T09:50:12Z"
}
```

> **Design Comments:**
> * **High-Volume Write Efficiency:** Event and audit logs (e.g., `PATIENT_CHECK_IN`, `MESSAGE_SENT`, `ADMIN_LOGIN`, `DOCTOR_DELETED`) grow rapidly. Storing them in MongoDB keeps heavy write traffic off the transactional MySQL database.
> * **Flexible Payload:** The `metadata` sub-document adapts to each event type (e.g., IP/device info for check-ins, or target IDs for Admin actions).
> * **Recommended Index:** `{ "timestamp": -1 }` and `{ "actorRole": 1, "actorId": 1 }`. Optionally add a **TTL (Time-To-Live) index** on `timestamp` if retention policies expire operational logs automatically.

### Collection: messages

```json
{
  "_id": "ObjectId('64jkl901234')",
  "conversationId": "conv_102_14",
  "appointmentId": 51,
  "sender": {
    "id": 102,
    "role": "patient",
    "name": "John Smith"
  },
  "recipient": {
    "id": 14,
    "role": "doctor",
    "name": "Dr. Emily Carter"
  },
  "body": "Hello Doctor, I attached my latest blood test results before tomorrow's visit.",
  "attachments": [
    {
      "fileName": "blood_test_dec2026.pdf",
      "fileUrl": "https://storage.smartclinic.example/messages/blood_test_dec2026.pdf",
      "sizeBytes": 245120,
      "mimeType": "application/pdf"
    }
  ],
  "readAt": null,
  "sentAt": "2026-12-24T18:05:00Z"
}
```

> **Design Comments:**
> * **Rich Messaging & Attachments:** Embedding `attachments` metadata directly in the message keeps chat threads fast to render without extra tables or joins (actual binary files live in object storage like S3/GCS).
> * **Conversation Grouping:** `conversationId` groups messages between a patient and doctor efficiently, while `appointmentId` stays optional for general follow-ups.
> * **Delivery Tracking:** `readAt` remains `null` until the recipient opens the message, supporting unread badges and notification logic.
> * **Recommended Index:** `{ "conversationId": 1, "sentAt": 1 }` and `{ "recipient.id": 1, "readAt": 1 }`.
