package com.example.cafe.giftcard;

import java.util.List;
import java.util.Optional;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Service;

@Service
@PreAuthorize("isAuthenticated()")
public class GiftCardService {

    private static final String CASHIER = "ROLE_CASHIER";

    private final GiftCardRepository cards;

    public GiftCardService(GiftCardRepository cards) {
        this.cards = cards;
    }

    /** Empty both for a missing card and for a card of someone else. */
    public Optional<GiftCard> find(String code, Authentication user) {
        return seesEverything(user) ? cards.findById(code) : cards.findByCodeAndOwner(code, user.getName());
    }

    public List<GiftCard> list(Authentication user) {
        return seesEverything(user) ? cards.findAllByOrderByCode() : cards.findByOwnerOrderByCode(user.getName());
    }

    private static boolean seesEverything(Authentication user) {
        return user.getAuthorities().stream().map(GrantedAuthority::getAuthority).anyMatch(CASHIER::equals);
    }
}
