package com.example.cafe.member;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;

@Service
public class MemberDirectory {

    private final Set<String> phones = ConcurrentHashMap.newKeySet();

    public void signUp(SignUpRequest request) {
        if (!phones.add(request.phone())) {
            throw new PhoneTakenException();
        }
    }
}
