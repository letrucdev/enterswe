package com.example.clinic.appointment;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface AppointmentRepository
        extends JpaRepository<Appointment, Long>, JpaSpecificationExecutor<Appointment> {

    boolean existsBySlotIdAndStatusNot(Long slotId, AppointmentStatus status);

    @Override
    @EntityGraph(attributePaths = {"slot.doctor", "patient"})
    Page<Appointment> findAll(Specification<Appointment> filter, Pageable page);

    @Override
    @EntityGraph(attributePaths = {"slot.doctor", "patient"})
    Optional<Appointment> findOne(Specification<Appointment> filter);
}
