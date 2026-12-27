package com.example.clinic.appointment;

import com.example.clinic.account.Account;
import com.example.clinic.account.AccountRepository;
import com.example.clinic.account.Role;
import com.example.clinic.auth.CurrentUser;
import com.example.clinic.common.PageResponse;
import com.example.clinic.error.BusinessException;
import com.example.clinic.error.ErrorCode;
import com.example.clinic.slot.TimeSlot;
import com.example.clinic.slot.TimeSlotRepository;
import java.time.Clock;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AppointmentService {

    private static final Sort BY_TIME = Sort.by("slot.startsAt", "id");

    private final AppointmentRepository appointments;
    private final TimeSlotRepository slots;
    private final AccountRepository accounts;
    private final AppointmentPolicy policy;
    private final Clock clock;

    public AppointmentService(
            AppointmentRepository appointments,
            TimeSlotRepository slots,
            AccountRepository accounts,
            AppointmentPolicy policy,
            Clock clock) {
        this.appointments = appointments;
        this.slots = slots;
        this.accounts = accounts;
        this.policy = policy;
        this.clock = clock;
    }

    // #region book
    @Transactional
    public AppointmentResponse book(CurrentUser patient, BookingRequest request) {
        TimeSlot slot = requireBookableSlot(request.slotId());
        Account account = accounts.findById(patient.id()).orElseThrow();
        return AppointmentResponse.of(appointments.save(new Appointment(slot, account, request.reason())));
    }

    /** Gives the common case a clear answer. Two parallel bookings are told apart by the unique index. */
    private TimeSlot requireBookableSlot(Long slotId) {
        TimeSlot slot =
                slots.findById(slotId).orElseThrow(() -> new BusinessException(ErrorCode.SLOT_NOT_FOUND));
        if (slot.hasStarted(clock.instant())) {
            throw new BusinessException(ErrorCode.SLOT_STARTED);
        }
        if (appointments.existsBySlotIdAndStatusNot(slotId, AppointmentStatus.CANCELLED)) {
            throw new BusinessException(ErrorCode.SLOT_TAKEN);
        }
        return slot;
    }
    // #endregion book

    @Transactional
    public AppointmentResponse cancel(CurrentUser user, Long id) {
        Appointment appointment = requireVisible(user, id);
        if (user.role() == Role.RECEPTIONIST) {
            appointment.cancelByReceptionist();
        } else {
            appointment.cancelByPatient(clock.instant(), policy.minCancelNotice());
        }
        return AppointmentResponse.of(appointment);
    }

    @Transactional
    public AppointmentResponse move(CurrentUser user, Long id, MoveRequest request) {
        Appointment appointment = requireVisible(user, id);
        appointment.requireBooked();
        appointment.moveTo(requireBookableSlot(request.slotId()));
        return AppointmentResponse.of(appointment);
    }

    @Transactional
    public AppointmentResponse complete(CurrentUser user, Long id, ResultRequest request) {
        Appointment appointment = requireVisible(user, id);
        appointment.complete(request.resultNote(), clock.instant());
        return AppointmentResponse.of(appointment);
    }

    public AppointmentResponse get(CurrentUser user, Long id) {
        return AppointmentResponse.of(requireVisible(user, id));
    }

    public PageResponse<AppointmentResponse> search(CurrentUser user, AppointmentFilter filter, int page, int size) {
        Specification<Appointment> visible = AppointmentAccess.visibleTo(user).and(filter.in(clock.getZone()));
        return PageResponse.of(appointments
                .findAll(visible, PageRequest.of(page, size, BY_TIME))
                .map(AppointmentResponse::of));
    }

    // #region visible
    /** Someone else's appointment gives the same answer as a missing one, so ids cannot be probed. */
    private Appointment requireVisible(CurrentUser user, Long id) {
        Specification<Appointment> withId = (root, query, cb) -> cb.equal(root.get("id"), id);
        return appointments
                .findOne(AppointmentAccess.visibleTo(user).and(withId))
                .orElseThrow(() -> new BusinessException(ErrorCode.APPOINTMENT_NOT_FOUND));
    }
    // #endregion visible
}
