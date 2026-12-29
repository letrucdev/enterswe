export const ERROR_CODES = {
  VALIDATION_FAILED: { status: 400, detail: 'The request is not valid' },
  SLOT_TIME_INVALID: { status: 400, detail: 'The time slot is outside working hours or has the wrong length' },
  BAD_CREDENTIALS: { status: 401, detail: 'Email or password is wrong' },
  REFRESH_TOKEN_INVALID: { status: 401, detail: 'The login session is no longer valid' },
  SLOT_NOT_FOUND: { status: 404, detail: 'Time slot not found' },
  APPOINTMENT_NOT_FOUND: { status: 404, detail: 'Appointment not found' },
  EMAIL_EXISTS: { status: 409, detail: 'Email is already registered' },
  SLOT_OVERLAP: { status: 409, detail: 'The time slot overlaps an existing one' },
  SLOT_IN_USE: { status: 409, detail: 'The time slot has been booked, so it cannot be deleted' },
  SLOT_STARTED: { status: 409, detail: 'The time slot has already started' },
  SLOT_TAKEN: { status: 409, detail: 'The time slot is already booked' },
  APPOINTMENT_CLOSED: { status: 409, detail: 'The appointment is already cancelled or completed' },
  APPOINTMENT_NOT_STARTED: { status: 409, detail: 'It is not yet time for the appointment' },
  CANCEL_TOO_LATE: { status: 409, detail: 'It is too late to cancel online, contact the receptionist' },
  DATA_CONFLICT: { status: 409, detail: 'The data has just changed, try again' },
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;
