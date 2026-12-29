package com.example.cafe.examples.door;

import java.security.Principal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/door")
public class DoorController {

    // #region endpoints
    @GetMapping("/sign")
    String sign() {
        return "Quán mở cửa lúc 7:00";
    }

    @GetMapping("/schedule")
    String schedule(Principal user) {
        return "Lịch làm của " + user.getName();
    }

    @GetMapping("/safe")
    String safe() {
        return "Két tiền";
    }
    // #endregion endpoints
}
