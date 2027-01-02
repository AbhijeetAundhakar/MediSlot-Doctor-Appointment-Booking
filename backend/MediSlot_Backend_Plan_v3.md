# MediSlot – Backend Technical Design & 10-Day Plan

**Status:** Final

**Stack:** Java + Spring Boot + Spring Security (JWT) + Spring Data JPA + PostgreSQL + Flyway
**Companion file:** `MediSlot_Frontend_Plan.md` (React + Vite)
**L&C focus:** optimized database design + clean business logic that stays correct when many customers click at the same time.

---

## 0. At a glance

### What we build (10-day scope)

| In scope | Out of scope (do not add) |
|---|---|
| One login page for ADMIN, DOCTOR, PATIENT | Notifications, email, SMS |
| Admin adds doctors and their weekly timings | Payments, prescriptions, medical records |
| Patients see free 30-minute slots and request one | Reports beyond 4 dashboard counts |
| Doctors approve or reject requests | Refresh tokens, "forgot password" |
| Cancellation, history, role dashboards | Multiple hospitals, variable slot sizes |
| Double-booking prevention under concurrent requests | Caching layer, message queues |

### Key decisions (the "why" you will be asked in L&C)

1. **One `users` table for credentials + three profile tables** (`admins`, `doctors`, `patients`). You asked for separate tables per role, and that is right. The only addition is a small shared `users` table so the single login page does **one** indexed lookup by email instead of searching three tables.
2. **Slots are calculated, never stored.** Slots come from `doctor_availability` minus CONFIRMED appointments. No table of millions of pre-created slots.
3. **Only CONFIRMED appointments block a slot.** Any number of PENDING requests can exist for it.
4. **The database is the last line of defence.** Service code gives friendly errors, partial unique indexes guarantee correctness even if the code has a bug.
5. **Pessimistic lock for the one contended decision (doctor approves), optimistic `@Version` for everything else.**
6. **Stateless JWT**, so the app can run as several instances later without sessions.
7. If the hospital owner also treats patients, create a **second login with the DOCTOR role** (different email). No schema change needed.
8. **Role-wise packages** (`admin`, `doctor`, `patient`, `common`) in controller, service, repository, dto and mapper. The folder name equals the URL prefix, so debugging starts in the right place (section 8).
9. **Services are interfaces + `impl` classes** (the brief asks for dependence on abstractions). Controllers see only the interface.
10. **Booking rules are small classes** behind a `BookingRule` interface, not one long `if` chain (section 4.4).
11. **Read and write repositories are separate.** All locking and `save` live in `repository/common`. Role read repositories cannot modify data.

> **Working alone?** Each day below has a backend task. The frontend plan runs about 2 days behind the API, so the frontend never waits for you. Do the backend task first, then the frontend task of the same day. 10 days for both is tight: use the cut list in section 12 without guilt.

---

## 1. Tech stack

| Part | Choice | Note |
|---|---|---|
| Language | Java 21 | any LTS you already have is fine |
| Framework | Spring Boot (generate at start.spring.io, keep the default stable version) | Do not change the Boot version mid-project. Check the springdoc and JJWT versions against your Boot version |
| Dependencies | Spring Web, Security, Data JPA, Validation, PostgreSQL Driver, Flyway, Lombok (optional) | Flyway also needs `flyway-database-postgresql` |
| Extra libraries | `io.jsonwebtoken:jjwt-api/impl/jackson` (0.12.x), `springdoc-openapi-starter-webmvc-ui` | JWT and Swagger UI |
| Database | PostgreSQL 14+ | partial indexes are required |
| Tests | JUnit 5, Mockito, Spring Boot Test, ArchUnit (`archunit-junit5`, keeps the folder rules from breaking) | concurrency tests need a **real** PostgreSQL (Testcontainers if you have Docker, otherwise a separate local DB `medislot_test`). H2 cannot be used for them |
| Tools | Postman, Swagger UI, dbdiagram.io | |

---

## 2. Architecture

```
React (Vite)  --HTTP/JSON + JWT-->  Controller      (validate input, no business logic)
                                        |
                                     Service         (interface; logic in impl/: rules, transactions, locking)
                                        |
                                     Repository      (Spring Data JPA)
                                        |
                                     PostgreSQL      (constraints + partial unique indexes)
```

Rules:
- Controllers only call services and return DTOs. **Entities are never returned from APIs.**
- `@Transactional` lives on the service **implementation** methods only (not on interfaces, controllers or repositories).
- Time uses one injected `Clock` (zone from config) so "slot already passed" is testable and correct for the clinic's time zone.
- Code is organised **layer first, then role** (`controller/admin`, `service/doctor`, `repository/patient`, `dto/patient` ...). The folder name matches the URL prefix. Details in section 8.
- Controllers depend on **service interfaces** only. The logic lives in `service/<role>/impl/*Impl`. Controllers never touch repositories.

---

## 3. Database design

### 3.1 Design rules used

- **3NF, but practical.** Login data, role data and booking data are in separate tables. Doctor specialization is a lookup table (no typos like "Cardiologist" vs "cardiologist").
- **Every rule that must never be broken is a constraint** (FK, UNIQUE, CHECK), not only Java code.
- **Appointments store clinic-local `DATE` + `TIME`** (what the patient sees), audit columns use `TIMESTAMPTZ`.
- **No soft-delete flag on every table.** `users.is_active` is the only switch: an inactive doctor cannot log in and is hidden from patients, but old appointments stay valid.
- **Only 6 indexes on `appointments` besides the primary key.** Every extra index slows down every insert and update, which matters when many customers book at once.

### 3.2 Tables at a glance

| Table | Purpose | Important constraints |
|---|---|---|
| `users` | Credentials and common details of **everyone** who logs in | `UNIQUE(email)`, email must be lowercase, role is ADMIN / DOCTOR / PATIENT |
| `admins` | Hospital owner (root admin) profile | `user_id` unique FK |
| `specializations` | Lookup list (Cardiologist, ...) | `UNIQUE(name)` |
| `doctors` | Doctor profile | `user_id` unique FK, FK to specialization |
| `patients` | Patient profile | `user_id` unique FK |
| `doctor_availability` | Weekly working hours | `UNIQUE(doctor_id, day_of_week, start_time)`, `end_time > start_time` |
| `appointments` | Requests and their status | 3 partial unique indexes (see 3.5), status CHECK, FKs |

Relationships: `users 1-1 admins | doctors | patients`, `specializations 1-many doctors`, `doctors 1-many doctor_availability`, `doctors 1-many appointments`, `patients 1-many appointments`.

### 3.3 Diagram code for dbdiagram.io

How to use: open **dbdiagram.io** → *Go to app / New diagram* → delete the sample code → paste the code below. You will get the ER diagram with all tables, enums, relationships and index notes.

> dbdiagram cannot draw a `WHERE` condition, so the three **partial unique indexes** on `appointments` are listed with a note. The real definition is in the SQL in 3.4. Use that SQL for the database. Do not use dbdiagram's "Export to PostgreSQL" for the real database.

```dbml
Project medislot {
  database_type: 'PostgreSQL'
  Note: 'MediSlot - Doctor Appointment Booking (10-day project)'
}

Enum user_role {
  ADMIN
  DOCTOR
  PATIENT
}

Enum gender_type {
  MALE
  FEMALE
  OTHER
}

Enum appointment_status {
  PENDING
  CONFIRMED
  REJECTED
  CANCELLED
}

// ---------------------------------------------------------------
// ONE table for the single login page (ADMIN, DOCTOR, PATIENT)
// ---------------------------------------------------------------
Table users {
  id bigint [pk, increment]
  email varchar(150) [not null, unique, note: 'always stored in lowercase']
  password_hash varchar(100) [not null, note: 'BCrypt hash']
  full_name varchar(100) [not null]
  phone varchar(15)
  role user_role [not null]
  is_active boolean [not null, default: true, note: 'false = cannot log in']
  must_change_password boolean [not null, default: false, note: 'true for doctors created with a temporary password']
  last_login_at timestamptz
  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]

  Note: 'Credentials and common details of every person who can log in'
}

// ---------------------------------------------------------------
// Separate profile table for each role
// ---------------------------------------------------------------
Table admins {
  id bigint [pk, increment]
  user_id bigint [not null, unique, ref: - users.id]
  hospital_name varchar(150) [not null]

  Note: 'Hospital owner (root admin)'
}

Table specializations {
  id bigint [pk, increment]
  name varchar(100) [not null, unique]

  Note: 'Lookup table: Cardiologist, Dermatologist, ...'
}

Table doctors {
  id bigint [pk, increment]
  user_id bigint [not null, unique, ref: - users.id]
  specialization_id bigint [not null, ref: > specializations.id]
  qualification varchar(150)
  experience_years smallint

  indexes {
    specialization_id [name: 'idx_doctors_specialization']
  }

  Note: 'Hospital employee. Created by the admin only'
}

Table patients {
  id bigint [pk, increment]
  user_id bigint [not null, unique, ref: - users.id]
  date_of_birth date
  gender gender_type

  Note: 'Customer. Self-registers from the login page'
}

// ---------------------------------------------------------------
// Weekly working hours. Slots are calculated, never stored.
// ---------------------------------------------------------------
Table doctor_availability {
  id bigint [pk, increment]
  doctor_id bigint [not null, ref: > doctors.id]
  day_of_week smallint [not null, note: '1 = Monday ... 7 = Sunday']
  start_time time [not null]
  end_time time [not null]
  slot_minutes smallint [not null, default: 30]
  is_active boolean [not null, default: true]

  indexes {
    (doctor_id, day_of_week, start_time) [unique, name: 'uq_avail_doctor_day_start']
  }

  Note: 'Example: Monday 10:00 - 13:00, 30 minute slots'
}

// ---------------------------------------------------------------
// The busiest table. Read the index notes: they protect against
// double booking when many customers click at the same time.
// ---------------------------------------------------------------
Table appointments {
  id bigint [pk, increment]
  doctor_id bigint [not null, ref: > doctors.id]
  patient_id bigint [not null, ref: > patients.id]
  appointment_date date [not null, note: 'clinic local date']
  start_time time [not null]
  end_time time [not null]
  reason varchar(255)
  status appointment_status [not null, default: 'PENDING']
  doctor_remark varchar(255)
  version bigint [not null, default: 0, note: 'JPA @Version for optimistic locking']
  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]

  indexes {
    (doctor_id, appointment_date, start_time) [name: 'uq_appt_doctor_confirmed_slot', note: 'UNIQUE and PARTIAL (only rows with status CONFIRMED). Real DDL is in the SQL file. This is the double booking guard']
    (patient_id, appointment_date, start_time) [name: 'uq_appt_patient_confirmed_slot', note: 'UNIQUE and PARTIAL (only CONFIRMED). One patient cannot be in two places']
    (patient_id, doctor_id, appointment_date, start_time) [name: 'uq_appt_patient_active_request', note: 'UNIQUE and PARTIAL (PENDING or CONFIRMED). Blocks duplicate requests']
    (doctor_id, status, appointment_date, start_time) [name: 'idx_appt_doctor_status_date', note: 'doctor screens']
    (patient_id, appointment_date, start_time) [name: 'idx_appt_patient_date', note: 'patient history']
    (appointment_date, status) [name: 'idx_appt_date_status', note: 'admin filters']
  }

  Note: 'Only CONFIRMED rows block a slot. PENDING rows never block anyone'
}
```

### 3.4 PostgreSQL script (Flyway migration)

Save as `src/main/resources/db/migration/V1__init_schema.sql`.

```sql
-- =====================================================================
-- MediSlot  |  V1__init_schema.sql  (Flyway migration, PostgreSQL 14+)
-- =====================================================================

-- ---------- 1. users : the ONE table used by the login page ----------
CREATE TABLE users (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email                 VARCHAR(150) NOT NULL,
    password_hash         VARCHAR(100) NOT NULL,
    full_name             VARCHAR(100) NOT NULL,
    phone                 VARCHAR(15),
    role                  VARCHAR(10)  NOT NULL,
    is_active             BOOLEAN      NOT NULL DEFAULT TRUE,
    must_change_password  BOOLEAN      NOT NULL DEFAULT FALSE,
    last_login_at         TIMESTAMPTZ,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT uq_users_email      UNIQUE (email),
    CONSTRAINT chk_users_email_lc  CHECK (email = lower(email)),
    CONSTRAINT chk_users_role      CHECK (role IN ('ADMIN', 'DOCTOR', 'PATIENT'))
);

-- ---------- 2. role profile tables (one row per user of that role) ----------
CREATE TABLE admins (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id        BIGINT       NOT NULL,
    hospital_name  VARCHAR(150) NOT NULL,
    CONSTRAINT uq_admins_user UNIQUE (user_id),
    CONSTRAINT fk_admins_user FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE specializations (
    id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name  VARCHAR(100) NOT NULL,
    CONSTRAINT uq_specializations_name UNIQUE (name)
);

CREATE TABLE doctors (
    id                 BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id            BIGINT   NOT NULL,
    specialization_id  BIGINT   NOT NULL,
    qualification      VARCHAR(150),
    experience_years   SMALLINT,
    CONSTRAINT uq_doctors_user   UNIQUE (user_id),
    CONSTRAINT fk_doctors_user   FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_doctors_spec   FOREIGN KEY (specialization_id) REFERENCES specializations (id),
    CONSTRAINT chk_doctors_exp   CHECK (experience_years IS NULL OR experience_years BETWEEN 0 AND 70)
);
CREATE INDEX idx_doctors_specialization ON doctors (specialization_id);

CREATE TABLE patients (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id        BIGINT      NOT NULL,
    date_of_birth  DATE,
    gender         VARCHAR(10),
    CONSTRAINT uq_patients_user    UNIQUE (user_id),
    CONSTRAINT fk_patients_user    FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT chk_patients_gender CHECK (gender IS NULL OR gender IN ('MALE', 'FEMALE', 'OTHER'))
);

-- ---------- 3. weekly working hours of a doctor ----------
CREATE TABLE doctor_availability (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    doctor_id     BIGINT   NOT NULL,
    day_of_week   SMALLINT NOT NULL,            -- 1 = Monday ... 7 = Sunday (ISO)
    start_time    TIME     NOT NULL,
    end_time      TIME     NOT NULL,
    slot_minutes  SMALLINT NOT NULL DEFAULT 30,
    is_active     BOOLEAN  NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_avail_doctor FOREIGN KEY (doctor_id) REFERENCES doctors (id),
    CONSTRAINT uq_avail_doctor_day_start UNIQUE (doctor_id, day_of_week, start_time),
    CONSTRAINT chk_avail_day   CHECK (day_of_week BETWEEN 1 AND 7),
    CONSTRAINT chk_avail_time  CHECK (end_time > start_time),
    CONSTRAINT chk_avail_slot  CHECK (slot_minutes > 0)
);

-- ---------- 4. appointments : the busiest table ----------
CREATE TABLE appointments (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    doctor_id         BIGINT      NOT NULL,
    patient_id        BIGINT      NOT NULL,
    appointment_date  DATE        NOT NULL,      -- clinic-local date
    start_time        TIME        NOT NULL,      -- clinic-local time
    end_time          TIME        NOT NULL,
    reason            VARCHAR(255),
    status            VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    doctor_remark     VARCHAR(255),
    version           BIGINT      NOT NULL DEFAULT 0,   -- JPA @Version (optimistic lock)
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_appt_doctor  FOREIGN KEY (doctor_id)  REFERENCES doctors (id),
    CONSTRAINT fk_appt_patient FOREIGN KEY (patient_id) REFERENCES patients (id),
    CONSTRAINT chk_appt_status CHECK (status IN ('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED')),
    CONSTRAINT chk_appt_time   CHECK (end_time > start_time)
);

-- (A) THE double-booking guard: a doctor can have only ONE confirmed appointment per slot.
--     Also serves the "which slots are booked?" query as an index-only scan.
CREATE UNIQUE INDEX uq_appt_doctor_confirmed_slot
    ON appointments (doctor_id, appointment_date, start_time)
    WHERE status = 'CONFIRMED';

-- (B) A patient cannot be confirmed with two doctors at the same time.
CREATE UNIQUE INDEX uq_appt_patient_confirmed_slot
    ON appointments (patient_id, appointment_date, start_time)
    WHERE status = 'CONFIRMED';

-- (C) Stops duplicate requests (double click, retry) for the same doctor + slot.
CREATE UNIQUE INDEX uq_appt_patient_active_request
    ON appointments (patient_id, doctor_id, appointment_date, start_time)
    WHERE status IN ('PENDING', 'CONFIRMED');

-- (D) Doctor screens: pending list, today, upcoming.
CREATE INDEX idx_appt_doctor_status_date
    ON appointments (doctor_id, status, appointment_date, start_time);

-- (E) Patient screens: my appointments, newest first.
CREATE INDEX idx_appt_patient_date
    ON appointments (patient_id, appointment_date DESC, start_time DESC);

-- (F) Admin screens: all appointments filtered by date / status.
CREATE INDEX idx_appt_date_status
    ON appointments (appointment_date, status);
```

Second migration `V2__seed_specializations.sql`:

```sql
INSERT INTO specializations (name) VALUES
  ('General Physician'), ('Cardiologist'), ('Dermatologist'),
  ('Pediatrician'), ('Orthopedic'), ('Gynecologist'), ('ENT Specialist');
```

The first ADMIN is **not** in SQL (it needs a BCrypt hash). `AdminSeeder` creates it on first start from environment variables (see section 5).

### 3.5 Why each index exists

| Index | Query it serves | Why it matters under load |
|---|---|---|
| `uq_users_email` | Login: find user by email | One indexed lookup for all three roles |
| `uq_appt_doctor_confirmed_slot` (partial) | "Which slots are booked?" and **double-booking guard** | Small index (only CONFIRMED rows). Two simultaneous confirmations of the same slot cannot both succeed |
| `uq_appt_patient_confirmed_slot` (partial) | A patient cannot be confirmed with two doctors at the same time | Data correctness for free |
| `uq_appt_patient_active_request` (partial) | Blocks duplicate requests (double click, retry) | Protects against duplicate rows even if the frontend misbehaves |
| `idx_appt_doctor_status_date` | Doctor screens: pending list, today, upcoming | Rows come out already sorted, no sort step |
| `idx_appt_patient_date` | Patient history, newest first | |
| `idx_appt_date_status` | Admin filters by date and status | |
| `uq_avail_doctor_day_start` | Availability of one doctor on one weekday | Also prevents duplicate timings |

### 3.6 Verified on a real PostgreSQL 16

The script above was executed and tested while writing this plan:

| Test | Result |
|---|---|
| Two patients with PENDING requests for the same slot | Allowed (as designed) |
| Same patient requests same doctor + slot twice | Blocked by `uq_appt_patient_active_request` |
| Same patient confirmed with two doctors at the same time | Blocked by `uq_appt_patient_confirmed_slot` |
| Uppercase email, invalid status | Blocked by CHECK constraints |
| Two different requests for the same slot approved at the same moment | 2nd transaction **waited** for the 1st to commit, then failed on `uq_appt_doctor_confirmed_slot`. Exactly 1 confirmed row |
| Same as above **plus** "auto-reject other pending requests", **without** locking the doctor row | **Deadlock** (`40P01`): one transaction was aborted by PostgreSQL |
| Same scenario **with** the doctor row locked first | No deadlock. Loser gets a clean "already processed" result. 1 confirmed row |
| 200,000 appointment rows, "booked slots of a doctor on a date" (raw SQL with literal `'CONFIRMED'`) | `Index Only Scan` on `uq_appt_doctor_confirmed_slot` |
| 200,000 rows, doctor's pending list ordered by date and time | `Index Scan` on `idx_appt_doctor_status_date`, no sort step |

The deadlock result is why section 4.2 says **lock the doctor row first**.

---

## 4. Concurrency design (the core of this project)

### 4.1 What can go wrong and how we handle it

| # | Situation | Risk | Protection |
|---|---|---|---|
| 1 | Two patients request the same slot | None | PENDING never blocks a slot |
| 2 | Doctor approves two requests for the same slot at the same time (two tabs, two devices) | Two confirmed appointments | Doctor row lock + exists-check + partial unique index. Loser gets **HTTP 409** |
| 3 | Approve + auto-reject of other pending requests in parallel | Deadlock | Always lock **doctor row first, appointment row second** (tested, section 3.6) |
| 4 | Patient double-clicks "Book" | Duplicate pending rows | `uq_appt_patient_active_request` + frontend disables the button while the request is running |
| 5 | Same patient sends 4 requests in parallel to bypass "max 3 pending" | Limit bypassed | Lock the **patient row** (`FOR UPDATE`) while creating a request, so one patient's requests are processed one after another |
| 6 | Patient cancels while the doctor approves | Lost update | Approve uses the row lock. Cancel uses `@Version` (optimistic). The slower one gets **HTTP 409: "appointment changed, refresh"** |
| 7 | Hundreds of patients open the slot screen | Read load | Read-only transactions, tiny result, indexed, no locks. Reads never block writes in PostgreSQL |
| 8 | A request waits forever for a lock | Thread pile-up | `lock_timeout = 5s` on every connection. Timeout becomes HTTP 409 "busy, try again" |

### 4.2 Locking rules (follow exactly)

1. **Lock order is always: doctor row, then appointment row.** Never the other way around.
2. Approve and reject take the doctor lock. Booking takes the patient lock. Nothing else takes locks.
3. Keep transactions short: no HTTP calls, no `Thread.sleep`, nothing slow inside `@Transactional`.
4. Isolation level stays at PostgreSQL's default **READ COMMITTED**. The unique indexes give correctness, so SERIALIZABLE (which needs retry logic) is not needed.
5. Catch `DataIntegrityViolationException` on `saveAndFlush` and translate it into a business exception (409). Never leak a raw DB error.
6. Hikari pool of **20** connections is plenty. A bigger pool does not make PostgreSQL faster.

### 4.3 Approve appointment (doctor)

```java
// service/doctor/DoctorDecisionService.java  (the contract the controller uses)
public interface DoctorDecisionService {
    AppointmentResponse approve(Long appointmentId, Long doctorId);
    AppointmentResponse reject(Long appointmentId, Long doctorId, String remark);
}
```

```java
// service/doctor/impl/DoctorDecisionServiceImpl.java
@Service
@RequiredArgsConstructor
public class DoctorDecisionServiceImpl implements DoctorDecisionService {

    private final DoctorRepository doctorRepo;
    private final AppointmentRepository appointmentRepo;
    private final AppointmentMapper mapper;
    private final Clock clock;

    @Override
    @Transactional
    public AppointmentResponse approve(Long appointmentId, Long doctorId) {
        doctorRepo.findByIdForUpdate(doctorId)                        // (1) serialise this doctor's decisions
                  .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        Appointment a = appointmentRepo.findByIdForUpdate(appointmentId)   // (2) lock the row
                .filter(x -> x.getDoctor().getId().equals(doctorId))       // another doctor's id looks like "not found"
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (a.getStatus() != AppointmentStatus.PENDING)
            throw new InvalidStatusTransitionException(
                    "A " + a.getStatus() + " appointment cannot be approved");

        if (LocalDateTime.of(a.getAppointmentDate(), a.getStartTime()).isBefore(LocalDateTime.now(clock)))
            throw new BusinessRuleException("This slot time has already passed");

        if (appointmentRepo.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatus(
                doctorId, a.getAppointmentDate(), a.getStartTime(), AppointmentStatus.CONFIRMED))
            throw new SlotAlreadyBookedException();                     // friendly check

        a.setStatus(AppointmentStatus.CONFIRMED);
        try {
            appointmentRepo.saveAndFlush(a);                            // unique index fires HERE if we lost a race
        } catch (DataIntegrityViolationException e) {
            throw new SlotAlreadyBookedException();                     // -> HTTP 409
        }

        appointmentRepo.rejectOtherPending(doctorId, a.getAppointmentDate(), a.getStartTime(), a.getId());
        return mapper.toResponse(a);
    }
}
```

Repository parts that make it work:

```java
// repository/common/DoctorRepository.java
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from Doctor d where d.id = :id")
    Optional<Doctor> findByIdForUpdate(@Param("id") Long id);
}

// repository/common/AppointmentRepository.java  (all locking queries live in repository/common)
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Appointment a where a.id = :id")
    Optional<Appointment> findByIdForUpdate(@Param("id") Long id);

    boolean existsByDoctorIdAndAppointmentDateAndStartTimeAndStatus(
            Long doctorId, LocalDate date, LocalTime start, AppointmentStatus status);

    long countByPatientIdAndStatus(Long patientId, AppointmentStatus status);

    // start times of the booked slots: one small query for the slot screen
    @Query("select a.startTime from Appointment a "
         + "where a.doctor.id = :doctorId and a.appointmentDate = :date and a.status = :status")
    List<LocalTime> findStartTimes(@Param("doctorId") Long doctorId, @Param("date") LocalDate date,
                                   @Param("status") AppointmentStatus status);

    // bulk update: no entity is loaded, so we do NOT clear the persistence context
    @Modifying(flushAutomatically = true)
    @Query("""
           update Appointment a
              set a.status = com.medislot.entity.enums.AppointmentStatus.REJECTED,
                  a.doctorRemark = 'Slot was given to another patient'
            where a.doctor.id = :doctorId and a.appointmentDate = :date
              and a.startTime = :start
              and a.status = com.medislot.entity.enums.AppointmentStatus.PENDING
              and a.id <> :id
           """)
    int rejectOtherPending(@Param("doctorId") Long doctorId, @Param("date") LocalDate date,
                           @Param("start") LocalTime start, @Param("id") Long id);
}
```

### 4.4 Request appointment (patient)

The booking rules are small classes. `BookingServiceImpl` stays short and a new rule is just a new class.

```java
// service/patient/BookingService.java  (the contract the controller uses)
public interface BookingService {
    AppointmentResponse create(Long patientId, CreateAppointmentRequest req);
    AppointmentResponse cancel(Long patientId, Long appointmentId);
}

// service/patient/rule/BookingRule.java
public interface BookingRule {
    void check(BookingContext ctx);                    // throws BusinessRuleException (or a subclass) when the rule is broken
}

// service/patient/rule/BookingContext.java
public record BookingContext(Patient patient, Doctor doctor, LocalDate date, LocalTime startTime) {}
```

```java
// service/patient/impl/BookingServiceImpl.java
@Service
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private final PatientRepository patientRepo;
    private final DoctorRepository doctorRepo;
    private final AppointmentRepository appointmentRepo;
    private final SlotService slotService;             // interface from service/common
    private final List<BookingRule> rules;             // Spring injects ALL rules, sorted by @Order
    private final AppointmentMapper mapper;

    @Override
    @Transactional
    public AppointmentResponse create(Long patientId, CreateAppointmentRequest req) {
        Patient patient = patientRepo.findByIdForUpdate(patientId)   // lock ONLY this patient's row, BEFORE any rule runs
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        Doctor doctor = doctorRepo.findActiveById(req.doctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        BookingContext ctx = new BookingContext(patient, doctor, req.appointmentDate(), req.startTime());
        rules.forEach(rule -> rule.check(ctx));                      // 10 window, 20 slot free, 30 pending limit

        LocalTime end = slotService.requireValidSlot(doctor.getId(), ctx.date(), ctx.startTime()); // inside availability + on slot boundary

        Appointment a = new Appointment(doctor, patient, ctx.date(), ctx.startTime(), end, req.reason());
        try {
            return mapper.toResponse(appointmentRepo.saveAndFlush(a));
        } catch (DataIntegrityViolationException e) {                // duplicate request caught by the index
            throw new DuplicateRequestException("You already requested this slot");
        }
    }
    // cancel(...): PENDING any time, CONFIRMED until 2 hours before start, uses @Version (see 4.1 row 6)
}
```

```java
// service/patient/rule/BookingWindowRule.java
@Component @Order(10) @RequiredArgsConstructor
public class BookingWindowRule implements BookingRule {
    private final Clock clock;
    private final AppProperties props;

    @Override
    public void check(BookingContext ctx) {
        LocalDateTime now = LocalDateTime.now(clock);
        if (ctx.date().isBefore(now.toLocalDate()))
            throw new BusinessRuleException("Cannot book a past date");
        if (ctx.date().isAfter(now.toLocalDate().plusDays(props.maxDaysAhead())))
            throw new BusinessRuleException("Bookings open only " + props.maxDaysAhead() + " days ahead");
        if (LocalDateTime.of(ctx.date(), ctx.startTime()).isBefore(now))
            throw new BusinessRuleException("This time has already passed");
    }
}

// service/patient/rule/SlotNotConfirmedRule.java
@Component @Order(20) @RequiredArgsConstructor
public class SlotNotConfirmedRule implements BookingRule {
    private final AppointmentRepository appointmentRepo;

    @Override
    public void check(BookingContext ctx) {
        if (appointmentRepo.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatus(
                ctx.doctor().getId(), ctx.date(), ctx.startTime(), AppointmentStatus.CONFIRMED))
            throw new SlotAlreadyBookedException();
    }
}

// service/patient/rule/PendingLimitRule.java
@Component @Order(30) @RequiredArgsConstructor
public class PendingLimitRule implements BookingRule {
    private final AppointmentRepository appointmentRepo;
    private final AppProperties props;

    @Override
    public void check(BookingContext ctx) {
        if (appointmentRepo.countByPatientIdAndStatus(ctx.patient().getId(), AppointmentStatus.PENDING)
                >= props.maxPendingPerPatient())
            throw new BusinessRuleException("You already have " + props.maxPendingPerPatient() + " pending requests");
    }
}
```

Important:
- The rules that read the database (`SlotNotConfirmedRule`, `PendingLimitRule`) are only safe because the **patient row is already locked** when the chain runs (4.1 row 5). Never run the chain before the lock.
- The duplicate-request check stays in the database (`uq_appt_patient_active_request`). The service only translates the violation into HTTP 409.
- To add a rule (for example "no two confirmed appointments for the patient at the same time"), create one more `@Component @Order(n)` class. `BookingServiceImpl` does not change.

### 4.5 Slot generation

```java
// service/common/impl/SlotServiceImpl.java  (declared in the SlotService interface)
@Override
@Transactional(readOnly = true)
public List<SlotResponse> getSlots(Long doctorId, LocalDate date) {
    int dayOfWeek = date.getDayOfWeek().getValue();                          // 1 = Monday ... 7 = Sunday
    List<DoctorAvailability> windows =
            availabilityRepo.findByDoctorIdAndDayOfWeekAndActiveTrueOrderByStartTime(doctorId, dayOfWeek);

    Set<LocalTime> booked = new HashSet<>(
            appointmentRepo.findStartTimes(doctorId, date, AppointmentStatus.CONFIRMED)); // one small query

    LocalDateTime now = LocalDateTime.now(clock);
    List<SlotResponse> slots = new ArrayList<>();

    for (DoctorAvailability w : windows) {
        int step = w.getSlotMinutes();
        int endMin = w.getEndTime().toSecondOfDay() / 60;
        // integer minutes (not LocalTime.plusMinutes) so a window ending near midnight can never loop forever
        for (int m = w.getStartTime().toSecondOfDay() / 60; m + step <= endMin; m += step) {
            LocalTime start = LocalTime.ofSecondOfDay(m * 60L);
            if (LocalDateTime.of(date, start).isBefore(now)) continue;       // hide past slots of today
            slots.add(new SlotResponse(start, start.plusMinutes(step),
                    booked.contains(start) ? SlotStatus.BOOKED : SlotStatus.AVAILABLE));
        }
    }
    return slots;
}
```

### 4.6 Performance checklist for many customers

- `spring.jpa.open-in-view: false`
- `@Transactional(readOnly = true)` on every read method
- **Pagination on every list** (default size 10, max 50). Never return unbounded lists.
- **No N+1 queries:** list queries (in the `repository/<role>/*ReadRepository` interfaces) use `join fetch` on the to-one associations (appointment + doctor + user + patient + user) with a separate `countQuery`, or DTO projections.
- Dashboards use `count(...)` queries, not "load all and count in Java".
- No per-request database hit for authentication (JWT carries userId, role and profile id).
- Appointments table stays small: even 100 doctors x 16 slots x 365 days is about 580,000 slots a year at most, and only requested slots become rows.
- Day 8: run `EXPLAIN (ANALYZE)` on the 4 busiest queries with generated demo data and keep the results in `docs/`.

---

## 5. Single login for Admin, Doctor and Patient

### 5.1 Idea

One login page, one endpoint `POST /api/auth/login`. The **role comes from the database**, travels inside the JWT, and decides (a) which APIs are allowed and (b) which dashboard the frontend shows.

```
Browser                    Backend                                   Database
  | POST /api/auth/login      |                                          |
  | {email, password}  ---->  | find user by email  ------------------>  | users (unique email)
  |                           | BCrypt.matches(password, hash)           |
  |                           | read profile id by role  ------------->  | admins / doctors / patients (by user_id)
  |                           | build JWT {sub=userId, role, pid}        |
  | <-- {token, user{role}}   |                                          |
  | store token, go to /admin | /doctor | /patient by role               |
  | GET /api/doctor/...  ---->| JwtFilter: validate, set ROLE_DOCTOR     |  (no DB hit)
```

### 5.2 Who creates which account

| Role | Created by | How |
|---|---|---|
| ADMIN (hospital owner) | System, once | `AdminSeeder` on first start, from env vars `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `HOSPITAL_NAME`, only if no ADMIN exists |
| DOCTOR | Admin | `POST /api/admin/doctors` creates `users` + `doctors` in one transaction with a temporary password and `must_change_password = true` |
| PATIENT | The patient | `POST /api/auth/register` creates `users` + `patients` in one transaction |

Security rules:
- `role` is **never** accepted from a request body. The public register endpoint always creates PATIENT.
- Emails are trimmed and lowercased before saving and before lookup.
- Wrong email and wrong password give the **same** message: "Invalid email or password".
- Passwords: BCrypt, minimum 8 characters with a letter and a digit.

### 5.3 JWT

| Claim | Value | Used for |
|---|---|---|
| `sub` | user id | identity |
| `role` | ADMIN / DOCTOR / PATIENT | authorization |
| `pid` | id from the role's profile table (doctor id, patient id or admin id) | services do not need an extra lookup |
| `exp` | now + 120 minutes (configurable) | no refresh token in this version |

A deactivated doctor loses access when the token expires. Listing and booking already hide inactive doctors immediately.

### 5.4 Security configuration

URL prefixes make the role rules trivial: `/api/admin/**`, `/api/doctor/**`, `/api/patient/**`.

```java
@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, JwtAuthenticationFilter jwtFilter,
                                    RestAuthenticationEntryPoint entryPoint,
                                    RestAccessDeniedHandler deniedHandler) throws Exception {
        http.csrf(csrf -> csrf.disable())                       // stateless API, token in header
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/api/auth/login", "/api/auth/register",
                                 "/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/doctor/**").hasRole("DOCTOR")
                .requestMatchers("/api/patient/**").hasRole("PATIENT")
                .anyRequest().authenticated())                  // /api/doctors, /api/specializations, /api/auth/me ...
            .exceptionHandling(e -> e.authenticationEntryPoint(entryPoint)   // 401 JSON
                                     .accessDeniedHandler(deniedHandler))    // 403 JSON
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
}
```

```java
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwtService;

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            try {
                Claims c = jwtService.parse(header.substring(7));
                AuthUser me = new AuthUser(Long.valueOf(c.getSubject()),
                                           c.get("role", String.class),
                                           ((Number) c.get("pid")).longValue());
                SecurityContextHolder.getContext().setAuthentication(
                        new UsernamePasswordAuthenticationToken(me, null,
                                List.of(new SimpleGrantedAuthority("ROLE_" + me.role()))));
            } catch (JwtException | IllegalArgumentException e) {
                SecurityContextHolder.clearContext();           // bad/expired token = anonymous -> 401 later
            }
        }
        chain.doFilter(req, res);
    }
}
// public record AuthUser(Long userId, String role, Long profileId) {}
// controllers receive it with:  @AuthenticationPrincipal AuthUser me
```

Defence in depth: URL rule **and** ownership check in the service (a doctor can only touch appointments where `doctor_id = me.profileId()`; a patient only their own).

### 5.5 Login response

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 5,
    "fullName": "Dr. Rahul Mehta",
    "email": "rahul@medislot.com",
    "role": "DOCTOR",
    "mustChangePassword": true
  }
}
```

The frontend only needs `token` and `user.role` to choose the dashboard.

---

## 6. API reference

Base path `/api`. All bodies are JSON. Dates `yyyy-MM-dd`, times `HH:mm`. Lists are paged: `?page=0&size=10` and return `{ "content": [...], "page": 0, "size": 10, "totalElements": 42, "totalPages": 5 }`.

### Public and common

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| POST | `/auth/register` | public | Patient self-registration |
| POST | `/auth/login` | public | Login for all roles |
| GET | `/auth/me` | any | Current user (used to restore a session) |
| POST | `/auth/change-password` | any | `{currentPassword, newPassword}`, clears `mustChangePassword` |
| GET | `/specializations` | any | Lookup list |
| GET | `/doctors?specializationId=&page=&size=` | any | Active doctors for patients |
| GET | `/doctors/{id}` | any | One doctor with timings summary |
| GET | `/doctors/{id}/slots?date=2026-12-21` | any | Free and booked slots |

### Admin (`/api/admin/**`)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin/dashboard` | `{totalDoctors, totalPatients, totalAppointments, pendingAppointments}` |
| POST | `/admin/doctors` | Create doctor (`fullName, email, phone, tempPassword, specializationId, qualification, experienceYears`) |
| GET | `/admin/doctors?q=&page=&size=` | List doctors |
| GET | `/admin/doctors/{id}` | Doctor details |
| PUT | `/admin/doctors/{id}` | Update doctor |
| PATCH | `/admin/doctors/{id}/status` | `{active: true/false}` |
| POST | `/admin/doctors/{id}/availability` | `{dayOfWeek, startTime, endTime, slotMinutes}` |
| GET | `/admin/doctors/{id}/availability` | Weekly timings |
| PUT | `/admin/availability/{id}` | Update a timing |
| DELETE | `/admin/availability/{id}` | Remove a timing |
| GET | `/admin/patients?q=&page=&size=` | List patients |
| GET | `/admin/appointments?status=&doctorId=&date=&page=&size=` | All appointments with filters |

### Doctor (`/api/doctor/**`)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/doctor/dashboard` | `{pendingRequests, todayAppointments, upcomingAppointments}` |
| GET | `/doctor/appointments?status=&upcoming=&page=&size=` | Own appointments |
| GET | `/doctor/appointments/today` | Today's confirmed appointments |
| PATCH | `/doctor/appointments/{id}/approve` | PENDING to CONFIRMED |
| PATCH | `/doctor/appointments/{id}/reject` | `{remark}`, PENDING to REJECTED |

### Patient (`/api/patient/**`)

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/patient/appointments` | `{doctorId, appointmentDate, startTime, reason}` creates PENDING |
| GET | `/patient/appointments?status=&page=&size=` | Own history |
| PATCH | `/patient/appointments/{id}/cancel` | Cancel own appointment |

### Appointment response (same shape for all roles)

```json
{
  "id": 101,
  "doctor":  { "id": 1, "fullName": "Dr. Rahul Mehta", "specialization": "Cardiologist" },
  "patient": { "id": 7, "fullName": "Anita Sharma", "phone": "9876543210" },
  "appointmentDate": "2026-12-21",
  "startTime": "10:00",
  "endTime": "10:30",
  "reason": "Chest pain checkup",
  "status": "PENDING",
  "doctorRemark": null,
  "createdAt": "2026-12-15T10:12:45Z"
}
```

### Error response (one format everywhere)

```json
{
  "timestamp": "2026-12-15T10:12:45Z",
  "status": 409,
  "error": "Conflict",
  "message": "This slot has just been booked. Please choose another slot",
  "path": "/api/doctor/appointments/101/approve",
  "fieldErrors": null
}
```

| Exception | HTTP |
|---|---|
| `MethodArgumentNotValidException` (Bean Validation) | 400 with `fieldErrors` |
| `BusinessRuleException` (past date, limit reached ...) | 400 |
| `BadCredentialsException` | 401 |
| `DisabledException`, access denied | 403 |
| `ResourceNotFoundException` | 404 |
| `DuplicateResourceException` (email exists) | 409 |
| `SlotAlreadyBookedException`, `DuplicateRequestException`, `InvalidStatusTransitionException` | 409 |
| `ObjectOptimisticLockingFailureException`, `PessimisticLockingFailureException` (includes deadlock and lock timeout) | 409 "Please refresh and try again" |
| Anything else | 500 with a generic message (log the stack trace, never send it) |

---

## 7. Business rules

| Area | Rule |
|---|---|
| Booking window | Not in the past, at most 30 days ahead, not a time that already passed today |
| Slot | Must lie inside an active availability window of that weekday and on a 30-minute boundary |
| Blocking | Only CONFIRMED appointments block a slot |
| Patient | No duplicate request for the same doctor and slot. Max 3 PENDING at a time. Not confirmed with two doctors at the same time |
| Doctor | Acts only on own appointments. Only PENDING can be approved or rejected. Rejection needs a remark. Approving auto-rejects the other PENDING requests of the same slot |
| Cancellation | Patient: PENDING any time. CONFIRMED until 2 hours before start. REJECTED and CANCELLED are final |
| Availability | `end > start`, length is a multiple of the slot size, windows of one doctor on one weekday must not overlap. Changing availability never cancels existing appointments |

Status flow: `PENDING -> CONFIRMED | REJECTED | CANCELLED`, `CONFIRMED -> CANCELLED`.

All limits live in `AppProperties` (section 9), not as magic numbers in code. Each booking rule is one class in `service/patient/rule/` (section 4.4).

---

## 8. Folder structure (role-wise, interface-based)

### 8.1 The idea in one line

**Layer first, then role.** In `controller`, `service`, `repository`, `dto` and `mapper`, every class lives in one of four sub-folders: `admin`, `doctor`, `patient` or `common`. The folder name is the same word as the URL prefix, so you can go from a URL to its code without searching. Services are **interfaces**; the logic sits in `impl/` classes next to them.

```
URL  /api/doctor/appointments/101/approve
      │
      └─> controller/doctor/DoctorAppointmentController
            └─> service/doctor/DoctorDecisionService            (interface: the contract)
                  └─> service/doctor/impl/DoctorDecisionServiceImpl   (the code)
                        └─> repository/common/AppointmentRepository
```

| Folder | Holds | Rule of thumb |
|---|---|---|
| `admin/` | Things only the ADMIN uses (`/api/admin/**`) | URL starts with `/api/admin` |
| `doctor/` | Things only the DOCTOR uses (`/api/doctor/**`) | URL starts with `/api/doctor` |
| `patient/` | Things only the PATIENT uses (`/api/patient/**`) | URL starts with `/api/patient` |
| `common/` | Used by **more than one role** or by anyone logged in (login, slots, doctor directory, shared DTOs, repositories that own a table and its locks) | URL is `/api/auth/**`, `/api/doctors/**`, `/api/specializations` |

Not split by role (on purpose):
- `entity/`: one class per **table**. A table such as `appointments` belongs to all three roles.
- `exception/`, `config/`, `security/`: cross-cutting, not role specific.

### 8.2 Full tree

```
medislot-backend/
├── pom.xml
├── mvnw, mvnw.cmd, .mvn/
├── .gitignore
├── .env.example                      # DB_USER, DB_PASSWORD, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, HOSPITAL_NAME
├── docker-compose.yml                # optional: PostgreSQL for local development
├── README.md                         # setup, env vars, how to run tests, demo steps
├── docs/
│   ├── medislot.dbml                 # the diagram code from section 3.3
│   ├── er-diagram.png                # screenshot from dbdiagram.io
│   └── explain-results.md            # EXPLAIN ANALYZE output of the busiest queries
├── postman/
│   └── MediSlot.postman_collection.json      # one Postman folder per role: Common / Admin / Doctor / Patient
└── src/
    ├── main/
    │   ├── java/com/medislot/
    │   │   ├── MediSlotApplication.java
    │   │   │
    │   │   ├── config/                                 # NOT role specific
    │   │   │   ├── AppProperties.java                  # @ConfigurationProperties("app"): booking rules, jwt, clinic zone
    │   │   │   ├── ClockConfig.java                    # Clock bean built from app.clinic-zone
    │   │   │   ├── OpenApiConfig.java                  # Swagger with the "Authorize" (Bearer) button
    │   │   │   ├── AdminSeeder.java                    # creates the first ADMIN from env vars
    │   │   │   └── DevDataSeeder.java                  # @Profile("dev"): sample doctors, timings, patients
    │   │   │
    │   │   ├── security/                               # NOT role specific
    │   │   │   ├── SecurityConfig.java                 # filter chain, URL rules per role, BCrypt bean
    │   │   │   ├── JwtService.java                     # generate(user) / parse(token)  (concrete class, see 8.4)
    │   │   │   ├── JwtAuthenticationFilter.java
    │   │   │   ├── AuthUser.java                       # record(userId, role, profileId) = the principal
    │   │   │   ├── RestAuthenticationEntryPoint.java   # 401 as JSON
    │   │   │   └── RestAccessDeniedHandler.java        # 403 as JSON
    │   │   │
    │   │   ├── entity/                                 # one class per TABLE (shared by all roles)
    │   │   │   ├── User.java
    │   │   │   ├── Admin.java
    │   │   │   ├── Doctor.java                         # @OneToOne(LAZY) User, @ManyToOne(LAZY) Specialization
    │   │   │   ├── Patient.java
    │   │   │   ├── Specialization.java
    │   │   │   ├── DoctorAvailability.java
    │   │   │   ├── Appointment.java                    # @Version, @ManyToOne(LAZY) doctor and patient, @Enumerated(STRING) status, created/updated as Instant
    │   │   │   └── enums/
    │   │   │       ├── Role.java                       # ADMIN, DOCTOR, PATIENT
    │   │   │       ├── AppointmentStatus.java          # PENDING, CONFIRMED, REJECTED, CANCELLED
    │   │   │       ├── SlotStatus.java                 # AVAILABLE, BOOKED
    │   │   │       └── Gender.java
    │   │   │
    │   │   ├── repository/                             # ROLE-WISE
    │   │   │   ├── common/                             # WRITE side: one per table, owns save, delete and ALL locking queries
    │   │   │   │   ├── UserRepository.java             # findByEmail, existsByEmail
    │   │   │   │   ├── AdminRepository.java            # findByUserId
    │   │   │   │   ├── DoctorRepository.java           # findByUserId, findByIdForUpdate (lock), findActiveById, findActivePage (directory)
    │   │   │   │   ├── PatientRepository.java          # findByUserId, findByIdForUpdate (lock)
    │   │   │   │   ├── SpecializationRepository.java
    │   │   │   │   ├── DoctorAvailabilityRepository.java   # by doctor and weekday, overlap check
    │   │   │   │   └── AppointmentRepository.java      # findByIdForUpdate, exists, countByPatientIdAndStatus, findStartTimes, rejectOtherPending
    │   │   │   ├── admin/                              # READ side for ADMIN screens: extends Repository<>, so no save() or delete()
    │   │   │   │   ├── AdminDoctorReadRepository.java      # search doctors (any status) by name or email
    │   │   │   │   ├── AdminPatientReadRepository.java     # search patients
    │   │   │   │   └── AdminAppointmentReadRepository.java # filters (status, doctor, date) + dashboard counts
    │   │   │   ├── doctor/
    │   │   │   │   └── DoctorAppointmentReadRepository.java    # own list by status, today, upcoming, pending count
    │   │   │   └── patient/
    │   │   │       └── PatientAppointmentReadRepository.java   # own history by status
    │   │   │
    │   │   ├── dto/                                    # ROLE-WISE: who sends or receives it
    │   │   │   ├── common/
    │   │   │   │   ├── LoginRequest.java, RegisterRequest.java, ChangePasswordRequest.java
    │   │   │   │   ├── AuthResponse.java, UserResponse.java
    │   │   │   │   ├── DoctorResponse.java, SlotResponse.java
    │   │   │   │   ├── AppointmentResponse.java        # same shape for all roles (section 6)
    │   │   │   │   └── PageResponse.java, ErrorResponse.java
    │   │   │   ├── admin/
    │   │   │   │   ├── CreateDoctorRequest.java, UpdateDoctorRequest.java, StatusRequest.java
    │   │   │   │   ├── AvailabilityRequest.java, AvailabilityResponse.java
    │   │   │   │   └── AdminDashboardResponse.java
    │   │   │   ├── doctor/
    │   │   │   │   ├── RejectRequest.java
    │   │   │   │   └── DoctorDashboardResponse.java
    │   │   │   └── patient/
    │   │   │       └── CreateAppointmentRequest.java
    │   │   │
    │   │   ├── mapper/                                 # ROLE-WISE, hand-written (no MapStruct)
    │   │   │   ├── common/
    │   │   │   │   ├── UserMapper.java
    │   │   │   │   ├── DoctorMapper.java
    │   │   │   │   └── AppointmentMapper.java
    │   │   │   └── admin/
    │   │   │       └── AvailabilityMapper.java
    │   │   │
    │   │   ├── service/                                # ROLE-WISE. Interface here, implementation in impl/
    │   │   │   ├── common/
    │   │   │   │   ├── AuthService.java                # register, login, me, changePassword
    │   │   │   │   ├── DoctorQueryService.java         # read-only doctor directory for any logged-in user
    │   │   │   │   ├── SlotService.java                # getSlots, requireValidSlot (used by the slots API AND by booking)
    │   │   │   │   └── impl/
    │   │   │   │       ├── AuthServiceImpl.java
    │   │   │   │       ├── DoctorQueryServiceImpl.java
    │   │   │   │       └── SlotServiceImpl.java        # code of section 4.5
    │   │   │   ├── admin/
    │   │   │   │   ├── AdminDoctorService.java         # create (users + doctors in ONE transaction), update, status, list
    │   │   │   │   ├── AdminAvailabilityService.java   # CRUD + overlap and alignment rules
    │   │   │   │   ├── AdminPatientService.java
    │   │   │   │   ├── AdminAppointmentQueryService.java   # all appointments with filters (read-only, paged)
    │   │   │   │   ├── AdminDashboardService.java      # 4 counts
    │   │   │   │   └── impl/
    │   │   │   │       ├── AdminDoctorServiceImpl.java
    │   │   │   │       ├── AdminAvailabilityServiceImpl.java
    │   │   │   │       ├── AdminPatientServiceImpl.java
    │   │   │   │       ├── AdminAppointmentQueryServiceImpl.java
    │   │   │   │       └── AdminDashboardServiceImpl.java
    │   │   │   ├── doctor/
    │   │   │   │   ├── DoctorDecisionService.java      # approve, reject
    │   │   │   │   ├── DoctorAppointmentQueryService.java  # own list, today, upcoming (read-only, paged)
    │   │   │   │   ├── DoctorDashboardService.java
    │   │   │   │   └── impl/
    │   │   │   │       ├── DoctorDecisionServiceImpl.java  # the locking code of 4.3
    │   │   │   │       ├── DoctorAppointmentQueryServiceImpl.java
    │   │   │   │       └── DoctorDashboardServiceImpl.java
    │   │   │   └── patient/
    │   │   │       ├── BookingService.java             # create, cancel
    │   │   │       ├── PatientAppointmentQueryService.java # own history (read-only, paged)
    │   │   │       ├── impl/
    │   │   │       │   ├── BookingServiceImpl.java     # the patient-lock code of 4.4
    │   │   │       │   └── PatientAppointmentQueryServiceImpl.java
    │   │   │       └── rule/                           # one small class per booking rule (section 4.4)
    │   │   │           ├── BookingRule.java            # interface: void check(BookingContext ctx)
    │   │   │           ├── BookingContext.java         # record(patient, doctor, date, startTime)
    │   │   │           ├── BookingWindowRule.java      # @Order(10) not past, max 30 days ahead, time not passed
    │   │   │           ├── SlotNotConfirmedRule.java   # @Order(20) slot not already CONFIRMED
    │   │   │           └── PendingLimitRule.java       # @Order(30) max 3 PENDING per patient
    │   │   │
    │   │   ├── controller/                             # ROLE-WISE: URL prefix = folder name. Depends on service INTERFACES only
    │   │   │   ├── common/                             # /api/auth/**, /api/specializations, /api/doctors/**
    │   │   │   │   ├── AuthController.java             # register, login, me, change-password
    │   │   │   │   ├── SpecializationController.java
    │   │   │   │   └── DoctorDirectoryController.java  # GET /doctors, /doctors/{id}, /doctors/{id}/slots
    │   │   │   ├── admin/                              # /api/admin/**
    │   │   │   │   ├── AdminDashboardController.java
    │   │   │   │   ├── AdminDoctorController.java
    │   │   │   │   ├── AdminAvailabilityController.java
    │   │   │   │   ├── AdminPatientController.java
    │   │   │   │   └── AdminAppointmentController.java
    │   │   │   ├── doctor/                             # /api/doctor/**
    │   │   │   │   ├── DoctorDashboardController.java
    │   │   │   │   └── DoctorAppointmentController.java    # list, today, approve, reject
    │   │   │   └── patient/                            # /api/patient/**
    │   │   │       └── PatientAppointmentController.java   # create, list, cancel
    │   │   │
    │   │   └── exception/                              # NOT role specific
    │   │       ├── GlobalExceptionHandler.java         # @RestControllerAdvice, table in section 6
    │   │       ├── ResourceNotFoundException.java
    │   │       ├── BusinessRuleException.java
    │   │       ├── DuplicateResourceException.java
    │   │       ├── DuplicateRequestException.java
    │   │       ├── SlotAlreadyBookedException.java
    │   │       └── InvalidStatusTransitionException.java
    │   │
    │   └── resources/
    │       ├── application.yml
    │       ├── application-dev.yml                     # dev profile: seeders on, SQL logging, per-role log levels (8.8)
    │       └── db/migration/
    │           ├── V1__init_schema.sql                 # from section 3.4
    │           └── V2__seed_specializations.sql
    │
    └── test/
        ├── java/com/medislot/                          # test folders mirror main folders
        │   ├── support/
        │   │   └── AbstractPostgresIT.java             # Testcontainers or local medislot_test DB
        │   ├── architecture/
        │   │   └── ArchitectureTest.java               # ArchUnit: fails the build if a folder rule (8.6) is broken (8.9)
        │   ├── service/
        │   │   ├── common/
        │   │   │   └── SlotServiceTest.java            # Mockito: slot generation, past slots, booked slots (tests SlotServiceImpl)
        │   │   ├── doctor/
        │   │   │   └── DoctorDecisionServiceTest.java  # status rules, ownership
        │   │   └── patient/
        │   │       ├── BookingServiceTest.java         # create: lock, rules called, duplicate -> 409
        │   │       └── rule/
        │   │           ├── BookingWindowRuleTest.java  # fixed Clock, no Mockito needed
        │   │           ├── SlotNotConfirmedRuleTest.java
        │   │           └── PendingLimitRuleTest.java
        │   ├── security/
        │   │   └── JwtServiceTest.java                 # valid, expired, tampered token
        │   └── concurrency/
        │       ├── ConcurrentApprovalIT.java           # 20 threads approve 20 requests for ONE slot -> exactly 1 CONFIRMED
        │       └── ConcurrentBookingIT.java            # 20 parallel requests from ONE patient -> exactly 1 PENDING row
        └── resources/
            └── application-test.yml
```

### 8.3 How the interface and the implementation fit together

```java
// service/admin/AdminDoctorService.java        <- the contract (what the controller sees)
public interface AdminDoctorService {
    DoctorResponse create(CreateDoctorRequest req);
    DoctorResponse update(Long doctorId, UpdateDoctorRequest req);
    void setActive(Long doctorId, boolean active);
    PageResponse<DoctorResponse> list(String q, Pageable pageable);
}

// service/admin/impl/AdminDoctorServiceImpl.java   <- the code (transactions, rules)
@Service
@RequiredArgsConstructor
public class AdminDoctorServiceImpl implements AdminDoctorService {
    private final UserRepository userRepo;
    private final DoctorRepository doctorRepo;
    private final AdminDoctorReadRepository doctorReadRepo;
    private final PasswordEncoder encoder;

    @Override
    @Transactional                                   // transactions live on the implementation
    public DoctorResponse create(CreateDoctorRequest req) { /* users + doctors in one transaction */ }
    // ...
}

// controller/admin/AdminDoctorController.java
@RestController
@RequestMapping("/api/admin/doctors")
@RequiredArgsConstructor
public class AdminDoctorController {
    private final AdminDoctorService doctorService;  // the INTERFACE, never the Impl
    // ...
}
```

Spring finds the single `@Service` implementation of each interface automatically. If a second implementation is ever added, mark one `@Primary` or inject it by `@Qualifier`.

### 8.4 Where interfaces are used and where they are not

| Class kind | Interface? | Why |
|---|---|---|
| **Every `*Service`** | **Yes** | Business services must depend on abstractions (project brief). Controllers and other services are easy to test with Mockito. The implementation can be swapped later |
| `BookingRule` | **Yes** | Many small implementations. A new rule is a new class and `BookingServiceImpl` does not change (section 4.4) |
| Repositories | Already interfaces | Spring Data generates the implementation |
| Mappers, DTOs, entities, `AppProperties`, exceptions | No | One implementation, nothing to swap. An interface would only add files |
| `JwtService` | No (concrete) | Security infrastructure, one implementation, tested directly |
| `Clock`, `PasswordEncoder` | Already abstractions | JDK and Spring types, injected, so tests can replace them |

If you later add notifications, use the same pattern: `NotificationService` interface with `ConsoleNotificationService` as the implementation.

### 8.5 Read and write repositories

- `repository/common/*Repository` extends `JpaRepository`. It is the **only** place with `save`, `delete` and **every locking query** (`findByIdForUpdate`). This keeps the lock order of section 4.2 easy to audit.
- `repository/<role>/*ReadRepository` extends Spring Data's plain `Repository<T, ID>`. It exposes **only the methods you declare**, so a read service cannot accidentally call `save()` or `delete()`.
- Two repositories for the same entity is normal in Spring Data. The role-specific read repositories hold the paged, `join fetch` list queries and dashboard counts of that role.

```java
// repository/admin/AdminAppointmentReadRepository.java
public interface AdminAppointmentReadRepository extends Repository<Appointment, Long> {

    @Query("select count(a) from Appointment a")
    long countAll();

    long countByStatus(AppointmentStatus status);

    // filtered, paged list with join fetch + countQuery (see 4.6)
}
```

### 8.6 Rules that keep it clean (so you never get confused)

1. **Put a class in a role folder only if that role is the only user.** If two roles need it, move it to `common/`. Never copy a class into two role folders.
2. **Role folders never import each other.** `service/admin` must not call `service/doctor` and so on. Every role may use `common`, `entity` and `exception`. `common` must not import a role folder.
3. **Controllers depend on service interfaces only.** Never on an `impl` class and never on a repository.
4. **Nobody outside an `impl/` package refers to an `impl` class.** Spring wires them. Tests of the implementation are the only exception.
5. **Keep the role word in the class name** (`AdminDoctorService`, `DoctorAppointmentController`). Stack traces and logs show only the class name, and two beans with the same simple name in different packages clash in Spring. The only exceptions are `BookingService` (patient) and `DoctorDecisionService` (doctor): their folder already shows the role.
6. **Same name pattern everywhere:** `<Role><Thing>Controller`, `<Role><Thing>Service` + `<Role><Thing>ServiceImpl`, `<Role><Thing>ReadRepository`, `<Thing>Request`, `<Thing>Response`.
7. **Controller folder = URL prefix.** A controller in `controller/admin` uses `@RequestMapping("/api/admin/...")`, otherwise the Spring Security rules in section 5.4 stop matching your folders.
8. **Read and write are separate.** `*QueryService` and `*ReadRepository` are read-only (`@Transactional(readOnly = true)`). Services that change data (`BookingService`, `DoctorDecisionService`, `Admin*Service`) own the transactions and the locks. A booking bug means you only open the write side.
9. **Tests mirror main.** `service/doctor/impl/DoctorDecisionServiceImpl` is tested in `test/.../service/doctor/DoctorDecisionServiceTest`. Test classes are named after the interface.
10. **Rules 2 to 4 are enforced by a test** (8.9), not by memory.

### 8.7 "Where do I look?" debugging map

| Symptom | Open this first |
|---|---|
| Any `/api/admin/**` call fails | `controller/admin/*` → `service/admin/impl/*` |
| Doctor cannot approve or reject (409, 403, wrong status) | `controller/doctor/DoctorAppointmentController` → `service/doctor/impl/DoctorDecisionServiceImpl` |
| Patient request refused (past date, limit, duplicate) | `service/patient/impl/BookingServiceImpl` → the message tells you which `service/patient/rule/*Rule` |
| Slot shows AVAILABLE or BOOKED wrongly | `service/common/impl/SlotServiceImpl` (used by the slots API and by booking) |
| Login, 401 or 403 problem | `controller/common/AuthController` → `service/common/impl/AuthServiceImpl`, then `security/*` |
| Wrong JSON shape in a response | `dto/<role>/`, then `mapper/<role>/` |
| Wrong error code (400, 404, 409) | `exception/GlobalExceptionHandler` (table in section 6) |
| A list shows wrong rows or is slow | `repository/<role>/*ReadRepository` |
| Data wrong, double booking, deadlock | `repository/common/AppointmentRepository` (locks) + `uq_*` indexes (sections 3.5 and 4) |

Quick check: if the URL starts with `/api/doctor`, the whole path is `controller/doctor` → `service/doctor` → `repository/doctor` (reads) or `repository/common` (writes). Only `/api/auth`, `/api/doctors` and `/api/specializations` use `common`.

### 8.8 Role-wise logging

Because packages are role-wise, you can turn on detailed logs for one role only. Add this to `application-dev.yml`:

```yaml
logging:
  level:
    com.medislot.controller.doctor: DEBUG
    com.medislot.service.doctor: DEBUG        # only the doctor flow is noisy now
    com.medislot.service.patient.rule: DEBUG  # see which booking rule fired
    com.medislot.service.patient: INFO
    com.medislot.service.admin: INFO
    org.hibernate.SQL: DEBUG                  # SQL logging in dev only
```

### 8.9 Architecture test (keeps the structure clean over time)

Add `com.tngtech.archunit:archunit-junit5` (latest 1.x, test scope). The test fails the build when someone breaks a folder rule, so the structure cannot slowly rot.

```java
@AnalyzeClasses(packages = "com.medislot", importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

    @ArchTest
    static final ArchRule controllers_never_touch_repositories =
            noClasses().that().resideInAPackage("..controller..")
                    .should().dependOnClassesThat().resideInAPackage("..repository..");

    @ArchTest
    static final ArchRule nobody_uses_impl_classes_directly =
            noClasses().that().resideOutsideOfPackage("..impl..")
                    .should().dependOnClassesThat().resideInAPackage("..service..impl..");

    @ArchTest
    static final ArchRule services_never_use_controllers =
            noClasses().that().resideInAPackage("..service..")
                    .should().dependOnClassesThat().resideInAPackage("..controller..");

    @ArchTest
    static final ArchRule admin_stays_out_of_doctor_and_patient =
            noClasses().that().resideInAPackage("..admin..")
                    .should().dependOnClassesThat().resideInAnyPackage("..doctor..", "..patient..");

    @ArchTest
    static final ArchRule doctor_stays_out_of_admin_and_patient =
            noClasses().that().resideInAPackage("..doctor..")
                    .should().dependOnClassesThat().resideInAnyPackage("..admin..", "..patient..");

    @ArchTest
    static final ArchRule patient_stays_out_of_admin_and_doctor =
            noClasses().that().resideInAPackage("..patient..")
                    .should().dependOnClassesThat().resideInAnyPackage("..admin..", "..doctor..");

    @ArchTest
    static final ArchRule common_stays_out_of_all_roles =
            noClasses().that().resideInAPackage("..common..")
                    .should().dependOnClassesThat().resideInAnyPackage("..admin..", "..doctor..", "..patient..");
}
```

### 8.10 Checklist: adding a new endpoint

1. Decide the role from the URL (`/api/doctor/...` → `doctor`). Used by two roles? → `common`.
2. Add request and response DTOs in `dto/<role>/`.
3. Add the method to the service **interface** in `service/<role>/`, then implement it in `service/<role>/impl/`.
4. Reads need a new query? Add it to `repository/<role>/*ReadRepository`. Writes or locks go to `repository/common/`.
5. Add the controller method in `controller/<role>/`. Check the URL prefix matches the folder.
6. Add the test in the mirrored test folder. Run `ArchitectureTest`.

---

## 9. Configuration

`application.yml`:

```yaml
server:
  port: 8080

spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/medislot
    username: ${DB_USER:medislot}
    password: ${DB_PASSWORD:medislot}
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 5000
      connection-init-sql: "SET lock_timeout = '5s'"   # a request never waits forever for a row lock
  jpa:
    open-in-view: false
    hibernate:
      ddl-auto: validate            # Flyway owns the schema, Hibernate only checks it
    properties:
      hibernate:
        jdbc.time_zone: UTC
  flyway:
    enabled: true

app:
  clinic-zone: Asia/Kolkata
  jwt:
    secret: ${JWT_SECRET}           # at least 32 characters, never commit a real one
    expiry-minutes: 120
  booking:
    max-days-ahead: 30
    max-pending-per-patient: 3
    cancel-cutoff-hours: 2
    default-slot-minutes: 30
  admin:
    email: ${ADMIN_EMAIL:}
    password: ${ADMIN_PASSWORD:}
    hospital-name: ${HOSPITAL_NAME:MediSlot Hospital}
```

---

## 10. Testing plan

| Level | What | Tool |
|---|---|---|
| Unit | Slot generation (`SlotServiceImpl`), status transitions, JWT, service logic with mocked repositories and mocked service **interfaces** | JUnit 5 + Mockito |
| Rules | One tiny test per `BookingRule` class (past date, 31 days ahead, 4th pending ...) with a fixed `Clock` | JUnit 5 |
| Architecture | Folder rules of section 8.6 (no controller to repository, no role to role, no direct `impl` use) | ArchUnit |
| **Concurrency** | 20 threads approve 20 requests for one slot: exactly 1 CONFIRMED, others get 409, **no 500 and no deadlock error leaks out**. 20 parallel requests from one patient: exactly 1 PENDING row | JUnit + `ExecutorService` + `CountDownLatch` on a real PostgreSQL |
| API | Every endpoint per role, wrong role gets 403, no token gets 401 | Postman collection |
| Manual demo | Two browser windows: two patients request the same slot, the doctor approves in two tabs at once | Browser |

Concurrency test skeleton (inject the **interface** `DoctorDecisionService`, exactly as a controller does):

```java
@Test
void only_one_of_many_pending_requests_can_be_confirmed() throws Exception {
    int n = 20;                                         // 1 doctor, 20 patients, 20 PENDING requests for the same slot
    ExecutorService pool = Executors.newFixedThreadPool(n);
    CountDownLatch ready = new CountDownLatch(n), go = new CountDownLatch(1);

    List<Future<String>> results = new ArrayList<>();
    for (Long appointmentId : appointmentIds) {
        results.add(pool.submit(() -> {
            ready.countDown(); go.await();              // all threads fire at the same moment
            try { service.approve(appointmentId, doctorId); return "OK"; }
            catch (RuntimeException e) { return e.getClass().getSimpleName(); }
        }));
    }
    ready.await(); go.countDown();

    List<String> outcomes = new ArrayList<>();
    for (Future<String> f : results) outcomes.add(f.get(30, TimeUnit.SECONDS));

    assertThat(outcomes.stream().filter("OK"::equals)).hasSize(1);
    assertThat(outcomes).allMatch(o -> o.equals("OK")
            || o.equals("SlotAlreadyBookedException")
            || o.equals("InvalidStatusTransitionException"));       // never a raw DB or deadlock exception
    assertThat(countConfirmed(doctorId, date, time)).isEqualTo(1);
}
```

---

## 11. 10-day plan (backend)

| Day | Work | Done when |
|---|---|---|
| **1** | Paste the DBML into dbdiagram.io and review the diagram. Create the `medislot` database (docker-compose or local). Generate the Spring Boot project and create the empty role packages from section 8 (controller, service + impl, repository, dto, mapper). Add `V1` and `V2` migrations. Write `application.yml` | App starts, Flyway creates 7 tables, `ddl-auto: validate` passes. Diagram screenshot saved in `docs/` |
| **2** | Entities and repositories. `JwtService`, filter, `SecurityConfig`. `AuthService` (register, login, me). `AdminSeeder`. `GlobalExceptionHandler` and `ErrorResponse`. Swagger | Postman: register patient, login, `/auth/me` works. Seeded admin can log in. A patient calling `/api/admin/**` gets 403 |
| **3** | Admin doctors: create (users + doctors in one transaction), list, get, update, status. `GET /specializations`. `change-password`. `PageResponse` | Admin creates a doctor. The doctor logs in with `mustChangePassword: true` and changes the password |
| **4** | Availability CRUD with overlap and alignment rules. `GET /doctors` and `/doctors/{id}`. **`SlotService` and slots API** with Mockito tests | Slots for a sample doctor are correct (AVAILABLE, BOOKED, past slots hidden) |
| **5** | `BookingService` interface + `BookingServiceImpl.create` with the patient lock and the three `BookingRule` classes. Patient list. Cancel (PENDING) with `@Version` | Request works. Same request twice gives 409. 4th pending request is refused |
| **6** | **`DoctorDecisionService`**: approve and reject with doctor lock, unique-index safety net and auto-reject. Doctor list, today, dashboard. Cancel CONFIRMED with the 2-hour cut-off | Approve works. Approving a second request of the same slot gives 409. Reject needs a remark |
| **7** | Admin: patients list, appointments with filters, dashboard counts. Finish every rule in section 7. Clean error messages | Every endpoint in section 6 exists in Swagger and works |
| **8** | `ConcurrentApprovalIT` and `ConcurrentBookingIT`. Remaining unit tests, one test per booking rule and `ArchitectureTest`. Generate about 100k demo appointments and run `EXPLAIN (ANALYZE)` on the busiest queries. Fix what you find | All tests green. Results saved in `docs/explain-results.md` |
| **9** | Fix API issues the frontend finds. Tidy validation messages. Seed realistic demo data. Export the Postman collection. Check logs never print passwords or tokens | Frontend smoke test passes for all three roles |
| **10** | Full run-through on a fresh clone. Write the README. Final diagram. Prepare the demo | A teammate can follow the README and run the project. Demo script rehearsed |

**Demo script (3 minutes):** two patients request the same slot, the doctor opens the pending list in two tabs, clicks Approve in both at once. One succeeds, the other shows "slot already booked". Then show the index in the diagram and the concurrency test passing.

---

## 12. If you fall behind (cut in this order)

1. Skip `DevDataSeeder`, load sample data with a SQL file.
2. Skip `change-password` and `mustChangePassword`. Admin tells the doctor the password.
3. Reduce admin appointment filters to `status` only.
4. Skip the Mockito tests except `SlotServiceTest`.
5. Skip `ArchitectureTest` (still follow the folder rules by hand).
6. **Never cut:** unique indexes, the doctor lock, the two concurrency tests. They are the point of this L&C project.

---

## 13. Definition of done

- [ ] `V1__init_schema.sql` creates the schema on an empty database and the app starts with `ddl-auto: validate`
- [ ] Single login works for ADMIN, DOCTOR and PATIENT, wrong role calls return 403
- [ ] Slots API returns correct AVAILABLE and BOOKED slots
- [ ] Booking, approval, rejection and cancellation follow the status flow
- [ ] 20 simultaneous approvals produce exactly one CONFIRMED appointment and no 500 errors
- [ ] No endpoint returns an entity, a stack trace or a password hash
- [ ] Every list is paged
- [ ] Controllers use only service interfaces. No controller touches a repository. `ArchitectureTest` is green
- [ ] Every booking rule is its own class and has a test
- [ ] README explains setup, environment variables, tests and the demo
