package com.example.clinic.account;

import com.example.clinic.error.BusinessException;
import com.example.clinic.error.ErrorCode;
import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AccountService {

    private final AccountRepository accounts;
    private final PasswordEncoder passwords;

    public AccountService(AccountRepository accounts, PasswordEncoder passwords) {
        this.accounts = accounts;
        this.passwords = passwords;
    }

    public AccountResponse registerPatient(RegisterRequest request) {
        return create(request.email(), request.password(), request.fullName(), Role.PATIENT);
    }

    public AccountResponse createStaff(StaffRequest request) {
        return create(request.email(), request.password(), request.fullName(), request.role().toRole());
    }

    public List<DoctorResponse> doctors() {
        return accounts.findDoctors();
    }

    // Not transactional: hashing is slow on purpose and must not hold a database connection.
    private AccountResponse create(String email, String password, String fullName, Role role) {
        if (accounts.existsByEmail(Account.normalizeEmail(email))) {
            throw new BusinessException(ErrorCode.EMAIL_EXISTS);
        }
        return AccountResponse.of(accounts.save(new Account(email, passwords.encode(password), fullName, role)));
    }
}
