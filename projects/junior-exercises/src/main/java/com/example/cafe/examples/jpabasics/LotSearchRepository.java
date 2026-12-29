package com.example.cafe.examples.jpabasics;

import com.example.cafe.examples.lot.BeanLot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface LotSearchRepository extends JpaRepository<BeanLot, Long>, JpaSpecificationExecutor<BeanLot> {
}
