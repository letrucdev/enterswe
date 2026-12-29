package com.example.cafe.examples.authzbasics;

import org.springframework.security.access.prepost.PreAuthorize;

/** Not a component: only the demo creates it. */
public class PriceBoard {

    // #region rules
    @PreAuthorize("hasRole('MANAGER')")
    public String changePrices() {
        return "Đã đổi bảng giá";
    }

    @PreAuthorize("#owner == authentication.name")
    public String readTips(String owner) {
        return "Tiền tip của " + owner;
    }
    // #endregion rules
}
