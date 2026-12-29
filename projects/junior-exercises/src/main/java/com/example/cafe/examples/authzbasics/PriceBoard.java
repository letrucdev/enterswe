package com.example.cafe.examples.authzbasics;

import org.springframework.security.access.prepost.PreAuthorize;

/** Not a component: only the demo creates it. */
public class PriceBoard {

    // #region role
    @PreAuthorize("hasRole('MANAGER')")
    public String changePrices() {
        return "Price board updated";
    }
    // #endregion role

    // #region owner
    @PreAuthorize("#owner == authentication.name")
    public String readTips(String owner) {
        return "Tips of " + owner;
    }
    // #endregion owner
}
