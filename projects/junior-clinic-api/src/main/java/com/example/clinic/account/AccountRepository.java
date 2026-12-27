package com.example.clinic.account;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AccountRepository extends JpaRepository<Account, Long> {

    boolean existsByEmail(String email);

    Optional<Account> findByEmail(String email);

    @Query("""
            select new com.example.clinic.account.DoctorResponse(a.id, a.fullName)
            from Account a
            where a.role = com.example.clinic.account.Role.DOCTOR
            order by a.fullName, a.id
            """)
    List<DoctorResponse> findDoctors();
}
