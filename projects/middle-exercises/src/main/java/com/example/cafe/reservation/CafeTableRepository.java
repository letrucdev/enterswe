package com.example.cafe.reservation;

import org.springframework.data.jpa.repository.JpaRepository;

interface CafeTableRepository extends JpaRepository<CafeTable, Long> {
}
