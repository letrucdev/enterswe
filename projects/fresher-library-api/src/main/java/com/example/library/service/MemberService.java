package com.example.library.service;

import com.example.library.domain.Member;
import com.example.library.domain.MemberStatus;
import com.example.library.dto.MemberRequest;
import com.example.library.dto.MemberResponse;
import com.example.library.error.BusinessException;
import com.example.library.error.ErrorCode;
import com.example.library.repository.MemberRepository;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class MemberService {

    private final MemberRepository members;

    public MemberService(MemberRepository members) {
        this.members = members;
    }

    @Transactional
    public MemberResponse create(MemberRequest request) {
        String email = request.email().toLowerCase(Locale.ROOT);
        if (members.existsByEmail(email)) {
            throw new BusinessException(ErrorCode.EMAIL_EXISTS);
        }
        return MemberResponse.of(members.save(new Member(request.fullName(), email)));
    }

    @Transactional
    public MemberResponse changeStatus(Long id, MemberStatus status) {
        Member member = find(id);
        member.changeStatus(status);
        return MemberResponse.of(member);
    }

    public MemberResponse get(Long id) {
        return MemberResponse.of(find(id));
    }

    private Member find(Long id) {
        return members.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
    }
}
