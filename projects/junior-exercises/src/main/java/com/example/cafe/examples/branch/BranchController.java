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
        return List.of(new BranchV1("District 1", "12 Le Loi, District 1"));
    }

    @GetMapping(version = "2")
    List<BranchV2> listV2() {
        return List.of(new BranchV2("District 1", new Address("12 Le Loi", "District 1")));
    }
    // #endregion versions

    record BranchV1(String name, String address) {
    }

    record BranchV2(String name, Address address) {
    }

    record Address(String street, String district) {
    }
}
