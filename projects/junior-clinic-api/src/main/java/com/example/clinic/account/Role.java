package com.example.clinic.account;

public enum Role {
    PATIENT,
    DOCTOR,
    RECEPTIONIST;

    /** For {@code @PreAuthorize}, which needs compile-time constants. */
    public static final String IS_PATIENT = "hasRole('PATIENT')";

    public static final String IS_DOCTOR = "hasRole('DOCTOR')";
    public static final String IS_RECEPTIONIST = "hasRole('RECEPTIONIST')";
    public static final String IS_PATIENT_OR_RECEPTIONIST = "hasAnyRole('PATIENT', 'RECEPTIONIST')";
}
