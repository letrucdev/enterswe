package com.example.cafe.warehouse;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;

import com.example.cafe.staff.StaffUsers;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@WebMvcTest(WarehouseController.class)
@Import({WarehouseSecurity.class, StaffUsers.class})
class WarehouseSecurityTest {

    private static final String ITEMS = "/warehouse/items";
    private static final RequestPostProcessor BARISTA = httpBasic("barista", "barista-pass");
    private static final RequestPostProcessor MANAGER = httpBasic("manager", "manager-pass");

    @Autowired
    private MockMvcTester mvc;

    @Test
    void everyoneOnTheStaffReadsTheList() {
        assertThat(mvc.get().uri(ITEMS)).hasStatus(HttpStatus.UNAUTHORIZED);
        assertThat(mvc.get().uri(ITEMS).with(BARISTA)).hasStatusOk();
        assertThat(mvc.get().uri(ITEMS).with(MANAGER)).hasStatusOk();
    }

    @Test
    void onlyTheManagerAddsAnItem() {
        assertThat(mvc.post().uri(ITEMS).content("Milk").with(BARISTA)).hasStatus(HttpStatus.FORBIDDEN);
        assertThat(mvc.post().uri(ITEMS).content("Milk").with(MANAGER)).hasStatus(HttpStatus.CREATED);
    }

    @Test
    void whatHasNoRuleIsDeniedEvenForTheManager() {
        assertThat(mvc.delete().uri(ITEMS).with(MANAGER)).hasStatus(HttpStatus.FORBIDDEN);
    }
}
