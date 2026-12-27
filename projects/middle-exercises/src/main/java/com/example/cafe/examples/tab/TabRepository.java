package com.example.cafe.examples.tab;

import org.springframework.data.jpa.repository.JpaRepository;

/** One repository for each aggregate. There is none for the lines. */
interface TabRepository extends JpaRepository<Tab, Long> {
}
