package com.example.library.web;

import com.example.library.dto.MemberRequest;
import com.example.library.dto.MemberResponse;
import com.example.library.dto.MemberStatusRequest;
import com.example.library.service.MemberService;
import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/members")
public class MemberController {

    private final MemberService service;

    public MemberController(MemberService service) {
        this.service = service;
    }

    @PostMapping
    ResponseEntity<MemberResponse> create(@Valid @RequestBody MemberRequest request) {
        MemberResponse member = service.create(request);
        return ResponseEntity.created(URI.create("/api/members/" + member.id())).body(member);
    }

    @GetMapping("/{id}")
    MemberResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PutMapping("/{id}/status")
    MemberResponse changeStatus(@PathVariable Long id, @Valid @RequestBody MemberStatusRequest request) {
        return service.changeStatus(id, request.status());
    }
}
