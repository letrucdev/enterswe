## Context

A small clinic takes bookings by phone and writes them in a spreadsheet. Two patients were once given the same time, and many people forget their appointment. The new system is a REST API for the clinic's application, with login for three roles.

## Goals

- Patients book and cancel appointments themselves, without phoning.
- There are never two active appointments in the same time slot.
- Each person sees only the data that belongs to them.
- Patients are reminded on the day before the appointment, and only once.

## Out of scope

- Payment, prescriptions, medical records.
- Forgotten password, email verification, login with Google. The Middle project uses OIDC for these.
- User interface.

## Glossary

| Term | Name in code | Meaning |
|---|---|---|
| Account | `Account` | A person who can log in, with exactly one role. |
| Role | `Role` | `PATIENT`, `DOCTOR` or `RECEPTIONIST`. |
| Time slot | `TimeSlot` | The period in which one doctor sees one person. |
| Appointment | `Appointment` | A patient booked into a time slot. |
| Active appointment | status other than `CANCELLED` | An appointment that holds a slot or has taken place. |
| Login session | `LoginSession` | One login on one device. |
| Clinic time | `clinic.time-zone` | Time zone `Asia/Ho_Chi_Minh`. |

## Business rules

| Code | Rule | Error code when broken |
|---|---|---|
| BR-01 | An email is unique, ignoring upper and lower case. | `EMAIL_EXISTS` |
| BR-02 | A password has at least 8 characters and at most 72 bytes. | `VALIDATION_FAILED` |
| BR-03 | A person who registers is always a patient. Only a receptionist can create doctor and receptionist accounts. | HTTP 403 |
| BR-04 | A time slot lasts 15 to 60 minutes, starts in the future and lies between 07:00 and 19:00 of one day in clinic time. | `SLOT_TIME_INVALID` |
| BR-05 | The time slots of one doctor do not overlap. | `SLOT_OVERLAP` |
| BR-06 | Each time slot has at most one active appointment. | `SLOT_TAKEN` |
| BR-07 | No booking or moving into a time slot that has started. | `SLOT_STARTED` |
| BR-08 | A patient can cancel only while at least 12 hours remain. A receptionist can cancel at any time. | `CANCEL_TOO_LATE` |
| BR-09 | A cancelled or completed appointment cannot be cancelled, moved or given a result. | `APPOINTMENT_CLOSED` |
| BR-10 | A doctor records a result only after the time slot has started. | `APPOINTMENT_NOT_STARTED` |
| BR-11 | A patient sees only their own appointments, a doctor only those in their own time slots, a receptionist sees all. Another person's appointment is answered as if it did not exist. | `APPOINTMENT_NOT_FOUND` |
| BR-12 | Tomorrow's appointments, by clinic time, are reminded once. One that is moved to another time is reminded again. | |
| BR-13 | A refresh token can be used only once. Using an old token again ends the whole login session. | `REFRESH_TOKEN_INVALID` |
| BR-14 | A time slot that has ever had an appointment cannot be deleted. | `SLOT_IN_USE` |

When booking, the system checks in this order: the time slot exists, BR-07, BR-06. When cancelling: the appointment is visible (BR-11), BR-09, BR-08.

## Use case specifications

### UC-01 Register and log in

- **Actor:** Everyone
- **Main flow:** A patient registers with email, password and full name. At login the system returns an access token that lives 15 minutes and a refresh token that lives 7 days.
- **Alternative flows:** Exchange the refresh token for a new pair of tokens, following BR-13. At logout the session is ended.
- **Error flow:** A wrong email and a wrong password give the same error `BAD_CREDENTIALS`.

### UC-02 Create a staff account

- **Actor:** Receptionist
- **Main flow:** The receptionist enters email, password, full name and the role doctor or receptionist.
- **Precondition:** The first receptionist is created from the configuration when the application starts.

### UC-03 Open a time slot

- **Actor:** Doctor
- **Main flow:** The doctor sends a start and an end time. The system checks BR-04 and BR-05.
- **Alternative flows:** Delete one of their own time slots, following BR-14.

### UC-04 Book an appointment

- **Actor:** Patient
- **Main flow:** The patient looks at the free slots of a doctor on a day, picks one and sends the reason for the visit.
- **Error flow:** When someone else has just booked the slot, the answer is `SLOT_TAKEN`.

### UC-05 Cancel an appointment

- **Actor:** Patient, receptionist
- **Result:** The appointment becomes `CANCELLED` and the slot is free again.

### UC-06 Move an appointment

- **Actor:** Receptionist
- **Main flow:** The receptionist moves an appointment to another time slot. The system checks BR-09, BR-07, BR-06.

### UC-07 Record a result

- **Actor:** Doctor
- **Main flow:** The doctor records the result of one of their own appointments. The appointment becomes `COMPLETED`.

### UC-08 View appointments

- **Actor:** Patient, doctor, receptionist
- **Main flow:** Filter by status and date range, sorted by appointment time, in pages. What each role sees follows BR-11.

### UC-09 Remind

- **Actor:** System
- **Main flow:** Every hour from 09:00 to 18:00 clinic time, the system finds tomorrow's `BOOKED` appointments that have not been reminded and sends a reminder.
- **Error flow:** When sending fails, the next run sends again.

## Acceptance criteria

- **AC-01:** When the API is called without a token, then it returns 401.
- **AC-02:** Given a logged-in patient, when they open a time slot, then it returns 403.
- **AC-03:** Given a free time slot, when two patients book it at the same time, then exactly one gets 201 and the other gets 409 `SLOT_TAKEN`.
- **AC-04:** Given an appointment of patient A, when patient B views or cancels it, then it returns 404.
- **AC-05:** Given an appointment 13 hours away, when the patient cancels, then it succeeds and the slot can be booked again. With 11 hours left the answer is 409 `CANCEL_TOO_LATE`.
- **AC-06:** Given a doctor with a slot from 09:00 to 09:30, when they open a slot from 09:15 to 09:45, then the answer is 409 `SLOT_OVERLAP`. A slot from 09:30 to 10:00 is accepted.
- **AC-07:** When a refresh token is used a second time, then the answer is 401 and the newest refresh token of that session no longer works either.
- **AC-08:** When two reminder processes run at the same time, then each appointment is reminded exactly once.
- **AC-09:** When sending a reminder fails, then the next run sends that appointment again.
- **AC-10:** Given an appointment at 00:30 UTC, when its day is decided, then the system uses the date in clinic time, not the UTC date.
- **AC-11:** When a receptionist moves a reminded appointment to another day, then it is reminded again.

## Non-functional requirements

- Times are stored in UTC and returned in ISO 8601 format.
- Passwords and refresh tokens are not stored in readable form and do not appear in logs.
- Logs contain no email, full name, visit reason or result.
- A page has at most 50 items, and no SQL statement is run for each row.
- Business errors are returned as Problem Details (RFC 9457).
