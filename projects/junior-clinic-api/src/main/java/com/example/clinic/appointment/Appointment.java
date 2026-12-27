package com.example.clinic.appointment;

import com.example.clinic.account.Account;
import com.example.clinic.error.BusinessException;
import com.example.clinic.error.ErrorCode;
import com.example.clinic.slot.TimeSlot;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Version;
import java.time.Duration;
import java.time.Instant;

@Entity
public class Appointment {

    public static final int REASON_MAX = 500;
    public static final int RESULT_NOTE_MAX = 2000;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "slot_id", nullable = false)
    private TimeSlot slot;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "patient_id", nullable = false)
    private Account patient;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private AppointmentStatus status = AppointmentStatus.BOOKED;

    @Column(nullable = false, length = REASON_MAX)
    private String reason;

    @Column(length = RESULT_NOTE_MAX)
    private String resultNote;

    private Instant remindedAt;

    @Version
    private int version;

    protected Appointment() {
        // Required by JPA.
    }

    public Appointment(TimeSlot slot, Account patient, String reason) {
        this.slot = slot;
        this.patient = patient;
        this.reason = reason;
    }

    // #region rules
    public void cancelByPatient(Instant now, Duration minNotice) {
        requireBooked();
        if (slot.getStartsAt().isBefore(now.plus(minNotice))) {
            throw new BusinessException(ErrorCode.CANCEL_TOO_LATE);
        }
        status = AppointmentStatus.CANCELLED;
    }

    public void cancelByReceptionist() {
        requireBooked();
        status = AppointmentStatus.CANCELLED;
    }

    public void moveTo(TimeSlot newSlot) {
        requireBooked();
        slot = newSlot;
        // BR-12: the patient was told the old time.
        remindedAt = null;
    }

    public void complete(String note, Instant now) {
        requireBooked();
        if (!slot.hasStarted(now)) {
            throw new BusinessException(ErrorCode.APPOINTMENT_NOT_STARTED);
        }
        status = AppointmentStatus.COMPLETED;
        resultNote = note;
    }

    public void requireBooked() {
        if (status != AppointmentStatus.BOOKED) {
            throw new BusinessException(ErrorCode.APPOINTMENT_CLOSED);
        }
    }
    // #endregion rules

    public Long getId() {
        return id;
    }

    public TimeSlot getSlot() {
        return slot;
    }

    public Account getPatient() {
        return patient;
    }

    public AppointmentStatus getStatus() {
        return status;
    }

    public String getReason() {
        return reason;
    }

    public String getResultNote() {
        return resultNote;
    }

    public Instant getRemindedAt() {
        return remindedAt;
    }
}
