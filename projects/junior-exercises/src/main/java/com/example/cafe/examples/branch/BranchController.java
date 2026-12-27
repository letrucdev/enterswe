package com.example.cafe.examples.branch;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/branches")
public class BranchController {

    // #region versions
    /** Old clients read the address as one text. */
    @GetMapping(version = "1")
    List<BranchV1> listV1() {
        return List.of(new BranchV1("Quận 1", "12 Lê Lợi, Quận 1"));
    }

    @GetMapping(version = "2")
    List<BranchV2> listV2() {
        return List.of(new BranchV2("Quận 1", new Address("12 Lê Lợi", "Quận 1")));
    }
    // #endregion versions

    record BranchV1(String name, String address) {
    }

    record BranchV2(String name, Address address) {
    }

    record Address(String street, String district) {
    }
}
