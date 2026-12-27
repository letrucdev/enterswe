package com.example.cafe.giftcard;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.test.context.support.WithMockUser;

class GiftCardServiceIT extends IntegrationTest {

    @Autowired
    private GiftCardService service;

    @Autowired
    private GiftCardRepository cards;

    @BeforeEach
    void createCards() {
        cards.save(new GiftCard("AN-1", "an", 50_000));
        cards.save(new GiftCard("BINH-1", "binh", 70_000));
    }

    @Test
    @WithMockUser("an")
    void aCustomerSeesOnlyTheirCards() {
        assertThat(service.list(currentUser())).extracting(GiftCard::getCode).containsExactly("AN-1");
        assertThat(service.find("AN-1", currentUser())).isPresent();
        assertThat(service.find("BINH-1", currentUser())).isEmpty();
        assertThat(service.find("KHONG-CO", currentUser())).isEmpty();
    }

    @Test
    @WithMockUser(username = "quay", roles = "CASHIER")
    void aCashierSeesEveryCard() {
        assertThat(service.list(currentUser())).hasSize(2);
        assertThat(service.find("BINH-1", currentUser())).isPresent();
    }

    @Test
    void nobodySeesACardWithoutLogin() {
        Authentication someone = new TestingAuthenticationToken("an", null);

        assertThatThrownBy(() -> service.list(someone))
                .isInstanceOf(AuthenticationCredentialsNotFoundException.class);
    }

    private static Authentication currentUser() {
        return SecurityContextHolder.getContext().getAuthentication();
    }
}
