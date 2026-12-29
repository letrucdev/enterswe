package com.example.cafe.examples.topping;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

// #region repository
public interface ToppingRepository extends JpaRepository<Topping, Long> {

    List<Topping> findByPriceLessThanOrderByName(long price);
}
// #endregion repository
