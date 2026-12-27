package com.example.library.dto;

import com.example.library.domain.Member;
import com.example.library.domain.MemberStatus;

public record MemberResponse(Long id, String fullName, String email, MemberStatus status) {

    public static MemberResponse of(Member member) {
        return new MemberResponse(member.getId(), member.getFullName(), member.getEmail(), member.getStatus());
    }
}
