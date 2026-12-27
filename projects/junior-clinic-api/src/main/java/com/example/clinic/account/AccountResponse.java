package com.example.clinic.account;

public record AccountResponse(Long id, String email, String fullName, Role role) {

    static AccountResponse of(Account account) {
        return new AccountResponse(account.getId(), account.getEmail(), account.getFullName(), account.getRole());
    }
}
