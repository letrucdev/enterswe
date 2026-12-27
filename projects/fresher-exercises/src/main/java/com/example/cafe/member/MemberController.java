package com.example.cafe.member;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MemberController {

    private final MemberDirectory directory;

    public MemberController(MemberDirectory directory) {
        this.directory = directory;
    }

    @PostMapping("/api/members")
    @ResponseStatus(HttpStatus.CREATED)
    void signUp(@Valid @RequestBody SignUpRequest request) {
        directory.signUp(request);
    }
}
