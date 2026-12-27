package com.example.cafe.giftcard;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GiftCardRepository extends JpaRepository<GiftCard, String> {

    Optional<GiftCard> findByCodeAndOwner(String code, String owner);

    List<GiftCard> findByOwnerOrderByCode(String owner);

    List<GiftCard> findAllByOrderByCode();
}
