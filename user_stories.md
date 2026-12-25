# User Story Template

**Title:**
_As a [user role], I want [feature/goal], so that [reason]._

**Acceptance Criteria:**
1. [Criteria 1]
2. [Criteria 2]
3. [Criteria 3]

**Priority:** [High/Medium/Low]
**Story Points:** [Estimated Effort in Points]
**Notes:**
- [Additional information or edge cases]

---

## Admin User Stories

### 1. Log into the portal with your username and password to manage the platform securely

**Title:**
*As an Admin, I want to log in to the portal with my email and password, so that I can securely access administrative tools and manage the system.*

**Acceptance Criteria:**

1. Given a registered Admin with an active account, when they submit a valid email and matching password on the login screen, then they are authenticated with Admin privileges, issued a valid session/token, and redirected to the Admin dashboard (or intended return URL).
2. Given a user submits an invalid email format, an unregistered email, an incorrect password, or credentials belonging to a non-Admin account, when the login request is processed, then access to the Admin portal is denied with a generic error message ("Invalid email or password") without revealing which field failed or confirming account existence.
3. Given an Admin enters an incorrect password 5 consecutive times within 15 minutes, when they attempt another login, then the account or IP is temporarily rate-limited/locked and a clear retry message is displayed.

**Priority:** High
**Story Points:** 3
**Notes:**
* **Edge cases:** Leading/trailing whitespace on email (trim before lookup), case-insensitive email matching, expired/disabled Admin accounts, concurrent sessions policy, and handling slow/timed-out auth responses without duplicate submissions.
* **Security & NFRs:** Passwords must never be logged or returned in responses; transmit over HTTPS; log all Admin login attempts (successful and failed, with timestamp and IP) in the audit trail; verify whether MFA/SSO is required for privileged Admin access.
* **Dependencies:** Auth service / identity provider API, RBAC enforcement for Admin role, audit logging service, frontend form validation.

### 2. Log out of the portal to protect system access

**Title:**
*As an Admin, I want to log out of the portal, so that I can protect system access and prevent unauthorized actions on my session.*

**Acceptance Criteria:**
1. Given an authenticated Admin on any page of the portal, when they click the "Log out" action, then their active session/token is invalidated on the server, local auth storage/cookies are cleared, and they are redirected to the login screen.
2. Given an Admin has just logged out, when they use the browser "Back" button or try to access a protected Admin URL directly, then access is denied and they are redirected to the login screen without seeing cached sensitive data.
3. Given an Admin clicks "Log out" while an action is in flight or when the network is slow/intermittent, when the logout completes (or fails), then client-side credentials are still cleared immediately and a clear confirmation or retry message is shown if server-side revocation fails.

**Priority:** High
**Story Points:** 2
**Notes:**
* **Edge cases:** Multi-tab/multi-device behavior (decide whether logout invalidates only the current session or all active Admin sessions), expired token already invalidated before clicking logout (should still redirect cleanly without error), and browser cache-control headers (`no-store`) on Admin pages.
* **Security & NFRs:** Log the logout event in the audit trail (user ID, timestamp, IP) for compliance; revoke both access and refresh tokens if using JWT/OAuth.
* **Dependencies:** Auth/session management endpoint, audit logging service, global navigation/header component.

### 3. Add Doctors to the Portal

**Title:**
*As an Admin, I want to add doctors to the portal, so that new medical staff can access the system and manage patient appointments.*

**Acceptance Criteria:**
1. Given an authenticated Admin on the Doctor Management page, when they submit the "Add Doctor" form with valid required details (e.g., full name, email, specialty, license number), then a new doctor profile is created in the database, a confirmation message is displayed, and the doctor appears in the portal directory.
2. Given an Admin submits the form with missing mandatory fields, an invalid email format, or a duplicate email/license number, when the request is validated, then the submission is blocked and clear, field-specific error messages are shown without creating a partial record.
3. Given a new doctor account is successfully created, when the onboarding flow completes, then the doctor receives an invitation email with a temporary password or account-setup link, and the creation event is recorded in the audit log.

**Priority:** High
**Story Points:** 5
**Notes:**
* **Edge cases:** Leading/trailing whitespace in text fields, special characters or accents in doctor names, handling concurrent creation attempts with the same email, and email service timeouts during invitation dispatch.
* **Security & NFRs:** Enforce role-based access control (Admin only); never store or log plaintext passwords; validate license/email uniqueness at both application and database constraint levels.
* **Dependencies:** Doctor management API, database schema constraints, email/notification service, audit logging service.

### 4. Delete Doctor's Profile from the Portal

**Title:**
*As an Admin, I want to delete a doctor's profile from the portal, so that I can revoke access and keep the medical staff directory accurate when a doctor leaves.*

**Acceptance Criteria:**
1. Given an authenticated Admin viewing the Doctor Management directory, when they select "Delete" on a doctor's profile and confirm the action in a confirmation dialog, then the doctor's account is deactivated/removed from the active directory, their active sessions are invalidated, and a success message is displayed.
2. Given a doctor has upcoming scheduled appointments, when an Admin attempts to delete their profile, then the system warns the Admin about the existing appointments and prevents hard deletion until those appointments are reassigned or canceled (or performs a soft delete preserving historical records).
3. Given an Admin cancels the confirmation dialog, when the dialog closes, then no changes are made to the doctor's profile, access permissions, or appointments.

**Priority:** High
**Story Points:** 5
**Notes:**
* **Edge cases:** Preserving historical medical/appointment records for compliance and reporting (prefer soft delete with `is_active = false` / `deleted_at` timestamp), attempting to delete an already-deleted profile in a stale browser tab, and revoking any active API/JWT tokens immediately.
* **Security & NFRs:** Log the deletion event (Admin ID, target doctor ID, timestamp, reason if provided) in the audit trail; restrict action strictly to the Admin role.
* **Dependencies:** Auth/session revocation service, appointment service check, audit logging service.

### 5. Run Stored Procedure in MySQL CLI for Monthly Appointment Statistics

**Title:**
*As an Admin, I want to run a stored procedure in the MySQL CLI to retrieve the number of appointments per month, so that I can track portal usage statistics and support operational reporting.*

**Acceptance Criteria:**
1. Given an authorized Admin connected to the target MySQL database via the CLI, when they execute the stored procedure (e.g., `CALL sp_get_monthly_appointments(year_param);` or without parameters for all months), then it returns a clear result set grouped by year and month showing the total count of appointments, ordered chronologically.
2. Given a month has no recorded appointments or invalid/out-of-range parameters are passed, when the procedure runs, then it either handles the empty range gracefully (returning `0` rows or zero-filled counts depending on specification) or raises a clear SQL error message without corrupting data.
3. Given the stored procedure is deployed, when it executes against the production-sized appointments table, then it runs as a strictly read-only query, completes within an acceptable SLA (e.g., < 2 seconds), and uses appropriate indexing on the appointment date column.

**Priority:** Medium
**Story Points:** 3
**Notes:**
* **Edge cases:** Distinguishing between completed, scheduled, and canceled appointments (clarify whether canceled appointments should be excluded or counted separately), time zone normalization (UTC vs. local clinic time) near month boundaries, and leap-year February dates.
* **Security & NFRs:** Grant `EXECUTE` privileges only to designated Admin database roles/users; document the exact CLI command, parameters, and expected output format in the internal runbook/README.
* **Dependencies:** MySQL database schema (`appointments` table index on `appointment_date`), DB migration script for versioning the stored procedure, DBA review.

---

## Patient User Stories

### 1. View List of Doctors Without Logging In

**Title:**
*As a Patient, I want to view a list of doctors without logging in, so that I can explore available options before registering.*

**Acceptance Criteria:**
1. Given an unauthenticated visitor on the public portal, when they navigate to the doctors directory page, then they can view the list of active doctors including public details (e.g., full name, specialty, clinic location, and brief bio).
2. Given an unauthenticated visitor viewing the directory, when they apply filters (e.g., by specialty or name), then the list updates accurately to show matching active doctors without exposing private contact details or internal IDs.
3. Given there are no active doctors matching a filter (or the directory is empty), when the page renders, then a clear, friendly empty-state message is displayed rather than a blank screen or error.

**Priority:** High
**Story Points:** 3
**Notes:**
* **Edge cases:** Soft-deleted/inactive doctors must never appear in the public list; pagination or lazy loading for large directories; handling slow network requests with a loading skeleton.
* **Security & NFRs:** Ensure the public endpoint strictly returns non-sensitive fields only (no personal email, license secrets, or internal notes) and is protected with basic rate limiting against scraping.
* **Dependencies:** Public doctor directory API, responsive directory UI, RBAC bypass strictly for read-only public doctor data.

### 2. Sign Up Using Email and Password

**Title:**
*As a Patient, I want to sign up using my email and password, so that I can create an account and book appointments.*

**Acceptance Criteria:**
1. Given a new Patient on the registration page, when they submit a valid email address, a password meeting complexity rules, and required basic profile details, then a new Patient account is created, the password is securely hashed, and a confirmation/verification message is displayed.
2. Given a user submits an invalid email format, a weak password, missing mandatory fields, or an email that is already registered, when the registration request is validated, then account creation is blocked and clear error messages are shown (avoiding leaking unnecessary details if required by security policy).
3. Given a Patient successfully signs up, when the account is created, then they are assigned the `Patient` role by default and cannot elevate privileges via request tampering.

**Priority:** High
**Story Points:** 3
**Notes:**
* **Edge cases:** Trimming whitespace and case-insensitive uniqueness check on email; handling concurrent sign-ups with the exact same email; deciding whether email verification is mandatory before booking.
* **Security & NFRs:** Transmit over HTTPS; never log plaintext passwords; apply rate limiting/CAPTCHA to prevent automated bot sign-ups.
* **Dependencies:** Auth/registration API, password hashing policy, email verification service (if enabled), database unique constraint on email.

### 3. Log In to the Portal

**Title:**
*As a Patient, I want to log in to the portal with my email and password, so that I can manage my bookings securely.*

**Acceptance Criteria:**
1. Given a registered Patient with an active account, when they submit a valid email and matching password on the login screen, then they are authenticated, issued a valid session/token with `Patient` role permissions, and redirected to their Patient dashboard (or intended return URL).
2. Given a user submits an invalid email format, an unregistered email, or an incorrect password, when the login request is processed, then authentication is denied with a generic error message ("Invalid email or password") without revealing which field failed.
3. Given a user enters an incorrect password 5 consecutive times within 15 minutes, when they attempt another login, then the account or IP is temporarily rate-limited/locked and a clear retry message is displayed.

**Priority:** High
**Story Points:** 3
**Notes:**
* **Edge cases:** Leading/trailing whitespace on email, case-insensitive email matching, unverified or suspended accounts, and preventing duplicate submissions on slow connections.
* **Security & NFRs:** Transmit over HTTPS; passwords must never be logged or returned in responses; verify whether "Remember me" or password reset is in scope for a separate story.
* **Dependencies:** Auth service / identity provider API, session/JWT handling, frontend login form validation.

### 4. Log Out of the Portal

**Title:**
*As a Patient, I want to log out of the portal, so that I can secure my account and prevent unauthorized access on shared devices.*

**Acceptance Criteria:**
1. Given an authenticated Patient on any page of the portal, when they click the "Log out" action, then their active session/token is invalidated on the server, local auth cookies/storage are cleared, and they are redirected to the login or public home screen.
2. Given a Patient has just logged out, when they click the browser "Back" button or try to access a protected Patient URL directly, then access is denied and they are redirected to the login screen without displaying cached personal or appointment data.
3. Given a Patient clicks "Log out" while their token has already expired or network connectivity is intermittent, when the action runs, then client-side credentials are cleared immediately so the user is never stuck in an authenticated UI state.

**Priority:** High
**Story Points:** 2
**Notes:**
* **Edge cases:** Multi-tab sessions (clearing state across open tabs), `Cache-Control: no-store` headers on authenticated Patient pages, and confirming graceful redirect if server revocation times out.
* **Security & NFRs:** Revoke both access and refresh tokens if using JWT/OAuth; ensure sensitive health/appointment data is wiped from browser memory/state.
* **Dependencies:** Auth/session revocation endpoint, global header/navigation component.

### 5. Book an Hour-Long Appointment with a Doctor

**Title:**
*As a Patient, I want to log in and book an hour-long appointment with a doctor, so that I can schedule a consultation at an available time.*

**Acceptance Criteria:**
1. Given an authenticated Patient selecting an active doctor, when they choose an available 1-hour time slot and confirm the booking, then the appointment is saved with a fixed 60-minute duration, linked to both the Patient and Doctor, and a booking confirmation is displayed.
2. Given a Patient attempts to book a time slot that is in the past, outside the doctor's working hours, or already booked (including concurrent booking attempts by another patient), when the request is processed, then the booking is rejected with a clear message and the UI refreshes available slots.
3. Given an unauthenticated visitor clicks "Book Appointment" from the public doctors list, when the portal handles the action, then they are prompted to log in or sign up and returned to the selected doctor's booking flow after authenticating.

**Priority:** High
**Story Points:** 5
**Notes:**
* **Edge cases:** Race conditions when two patients select the exact same slot simultaneously (enforce atomic DB constraint/transaction); time zone handling between client browser and clinic local time; preventing a patient from double-booking themselves in overlapping 1-hour slots.
* **Security & NFRs:** Enforce `Patient` ownership from the authenticated session token (never trust a `patient_id` sent blindly from the client); verify the target doctor is currently active.
* **Dependencies:** Appointment scheduling API, doctor availability calendar, database transaction/unique constraint to prevent double-booking, optional email confirmation service.

### 6. View Upcoming Appointments

**Title:**
*As a Patient, I want to view my upcoming appointments, so that I can prepare accordingly for my consultations.*

**Acceptance Criteria:**
1. Given an authenticated Patient on their dashboard or "My Appointments" page, when the page loads, then it displays a chronologically ordered list (soonest first) of their future scheduled appointments showing date, start/end time (1-hour window), doctor name, specialty, and status.
2. Given a Patient has no upcoming appointments, when they visit the page, then a clear empty-state message is shown with a direct call-to-action link to browse doctors and book an appointment.
3. Given a Patient is viewing their appointments, when the query runs on the backend, then it returns strictly the appointments belonging to that authenticated Patient, excluding past appointments and other patients' records.

**Priority:** High
**Story Points:** 3
**Notes:**
* **Edge cases:** Appointments starting "today" (ensure accurate cutoff using server/clinic time zone); clearly indicating canceled or rescheduled appointments if those statuses exist; formatting dates and times clearly for the user's locale.
* **Security & NFRs:** Strict authorization check (`appointment.patient_id == current_user.id`) to prevent IDOR (Insecure Direct Object Reference); paginate if a patient has many upcoming bookings.
* **Dependencies:** Appointments read API, Patient dashboard UI, date/time localization utilities.

---

## Doctor User Stories

### 1. Log In to the Portal

**Title:**
*As a Doctor, I want to log in to the portal with my email and password, so that I can securely access and manage my appointments.*

**Acceptance Criteria:**
1. Given a registered Doctor with an active account, when they submit a valid email and matching password on the login screen, then they are authenticated with `Doctor` role permissions, issued a valid session/token, and redirected to their Doctor dashboard (or appointment calendar).
2. Given a user submits an invalid email format, an unregistered email, an incorrect password, or credentials belonging to a deactivated/deleted Doctor account, when the login request is processed, then access is denied with a generic error message ("Invalid email or password") without revealing account status or which field failed.
3. Given a Doctor enters an incorrect password 5 consecutive times within 15 minutes, when they attempt another login, then the account or IP is temporarily rate-limited/locked and a clear retry message is displayed.

**Priority:** High
**Story Points:** 3
**Notes:**
* **Edge cases:** Leading/trailing whitespace on email, case-insensitive email matching, first-time login flow requiring password change if invited with a temporary password, and preventing duplicate submissions on slow connections.
* **Security & NFRs:** Transmit over HTTPS; passwords must never be logged or returned in responses; log login attempts for auditability; enforce strict RBAC so Doctor accounts cannot access Admin endpoints.
* **Dependencies:** Auth service / identity provider API, RBAC enforcement for Doctor role, frontend login form validation.

### 2. Log Out of the Portal

**Title:**
*As a Doctor, I want to log out of the portal, so that I can protect my data and prevent unauthorized access to patient information.*

**Acceptance Criteria:**
1. Given an authenticated Doctor on any page of the portal, when they click the "Log out" action, then their active session/token is invalidated on the server, local auth cookies/storage are cleared, and they are redirected to the login screen.
2. Given a Doctor has just logged out, when they use the browser "Back" button or try to access a protected Doctor URL directly, then access is denied and they are redirected to the login screen without displaying cached patient or schedule data.
3. Given a Doctor clicks "Log out" while their token has already expired or network connectivity is intermittent, when the action runs, then client-side credentials are cleared immediately so the portal never remains in an authenticated UI state.

**Priority:** High
**Story Points:** 2
**Notes:**
* **Edge cases:** Multi-tab sessions (clearing state across open tabs), `Cache-Control: no-store` headers on authenticated Doctor pages, and graceful redirect if server revocation times out.
* **Security & NFRs:** Revoke both access and refresh tokens if using JWT/OAuth; ensure sensitive patient/appointment data is wiped from browser memory/state.
* **Dependencies:** Auth/session revocation endpoint, global header/navigation component.

### 3. View My Appointment Calendar

**Title:**
*As a Doctor, I want to view my appointment calendar, so that I can stay organized and manage my daily and weekly schedule effectively.*

**Acceptance Criteria:**
1. Given an authenticated Doctor on the Calendar page, when the page loads, then it displays their scheduled appointments (and any marked unavailability blocks) in a clear calendar view (e.g., day, week, or month toggle) ordered by date and time.
2. Given a Doctor navigates between dates or switches calendar views, when the data loads, then only appointments assigned to that authenticated Doctor are returned and displayed with key summary info (e.g., start/end time, patient name, status).
3. Given a Doctor has no appointments scheduled for a selected day or week, when that period is viewed, then the calendar renders cleanly with available/empty time slots clearly distinguishable from booked or unavailable ones.

**Priority:** High
**Story Points:** 5
**Notes:**
* **Edge cases:** Time zone normalization (clinic local time vs. browser time zone), daylight saving time transitions, distinguishing canceled vs. active appointments, and responsive layout on tablets/smaller screens.
* **Security & NFRs:** Strict backend authorization (`appointment.doctor_id == current_user.id`) to prevent viewing other doctors' schedules.
* **Dependencies:** Calendar/Appointments read API, frontend calendar component, date/time localization utilities.

### 4. Mark Unavailability

**Title:**
*As a Doctor, I want to mark my unavailability, so that patients only see and can book genuinely available slots.*

**Acceptance Criteria:**
1. Given an authenticated Doctor on their schedule/availability page, when they select a date/time range (or full day) and mark it as unavailable, then the unavailability block is saved and those slots are immediately excluded from the public/patient booking flow.
2. Given a Doctor attempts to mark a time range unavailable that already contains confirmed patient appointments, when they submit the change, then the system warns them about the conflicting appointments and either prevents the override until handled or prompts for conflict resolution.
3. Given a Doctor removes or updates an existing unavailability block for a future date, when the change is saved, then those time slots become available again for patients to book.

**Priority:** High
**Story Points:** 5
**Notes:**
* **Edge cases:** Overlapping unavailability blocks (merge or reject cleanly), preventing marking past dates as unavailable, recurring unavailability (clarify whether single/range only is in MVP), and race condition where a patient books a slot at the exact moment the doctor blocks it.
* **Security & NFRs:** Verify ownership so a Doctor can only modify their own availability; enforce atomic database transactions when checking appointment conflicts.
* **Dependencies:** Doctor availability API, patient booking slot-calculation logic, calendar UI controls.

### 5. Update Profile with Specialization and Contact Information

**Title:**
*As a Doctor, I want to update my profile with my specialization and contact information, so that patients have accurate and up-to-date information.*

**Acceptance Criteria:**
1. Given an authenticated Doctor on their Profile Settings page, when they edit valid fields (e.g., specialization, clinic phone number, public email/bio) and save, then the changes are persisted in the database, a confirmation message is shown, and the updated details reflect in the public doctors directory.
2. Given a Doctor submits invalid data (e.g., malformed email, invalid phone format, empty required specialization), when the form is validated, then the update is blocked and clear, field-specific error messages are displayed without saving partial changes.
3. Given a Doctor edits their profile and refreshes or navigates away after saving, when they return to the Profile page, then the newly saved values are displayed accurately.

**Priority:** Medium
**Story Points:** 3
**Notes:**
* **Edge cases:** Trimming whitespace, special characters in specialization or bio, enforcing character length limits, and clarifying whether changing login email requires re-verification or is read-only.
* **Security & NFRs:** Enforce strict field allow-listing on the backend so a Doctor cannot modify privileged fields (e.g., `role`, `is_active`, `license_number`, or another doctor's profile ID).
* **Dependencies:** Doctor profile update API, input validation schema, public directory cache invalidation (if caching is used).

### 6. View Patient Details for Upcoming Appointments

**Title:**
*As a Doctor, I want to view the patient details for my upcoming appointments, so that I can prepare accordingly for each consultation.*

**Acceptance Criteria:**
1. Given an authenticated Doctor viewing an upcoming appointment in their calendar or appointment list, when they select the appointment, then they can view the relevant details of the associated patient (e.g., full name, contact info, date of birth, and any appointment notes/reason for visit if provided).
2. Given a Doctor attempts to access the details of a patient who does **not** have an upcoming (or authorized) appointment with them, when the backend handles the request, then access is strictly denied (`403 Forbidden`) and no patient data is returned.
3. Given a patient's record has optional fields left blank (e.g., missing phone number or notes), when the Doctor views the details panel, then those fields are handled gracefully (e.g., shown as "Not provided") without breaking the UI.

**Priority:** High
**Story Points:** 3
**Notes:**
* **Edge cases:** Handling canceled or past appointments according to data-retention/access policy, long patient notes wrapping cleanly in the UI, and preventing sensitive data from leaking into browser logs or URL query parameters.
* **Security & NFRs:** Enforce strict authorization (anti-IDOR) and minimum-necessary data exposure principles for health/personal data (GDPR/privacy compliance); consider audit logging access to patient details.
* **Dependencies:** Appointment & Patient details read API, RBAC/relationship-based authorization check, Doctor appointment detail UI.
