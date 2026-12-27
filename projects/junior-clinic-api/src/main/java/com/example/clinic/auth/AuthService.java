package com.example.clinic.auth;

import com.example.clinic.account.Account;
import com.example.clinic.account.AccountRepository;
import com.example.clinic.auth.LoginSessions.Rotation;
import com.example.clinic.error.BusinessException;
import com.example.clinic.error.ErrorCode;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager passwordLogin;
    private final AccountRepository accounts;
    private final AccessTokens accessTokens;
    private final LoginSessions sessions;
    private final TokenProperties properties;

    public AuthService(
            AuthenticationManager passwordLogin,
            AccountRepository accounts,
            AccessTokens accessTokens,
            LoginSessions sessions,
            TokenProperties properties) {
        this.passwordLogin = passwordLogin;
        this.accounts = accounts;
        this.accessTokens = accessTokens;
        this.sessions = sessions;
        this.properties = properties;
    }

    public TokenResponse login(LoginRequest request) {
        String email = Account.normalizeEmail(request.email());
        try {
            passwordLogin.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(email, request.password()));
        } catch (AuthenticationException ex) {
            throw new BusinessException(ErrorCode.BAD_CREDENTIALS);
        }
        Account account = accounts.findByEmail(email).orElseThrow();
        return tokens(account, sessions.open(account.getId()));
    }

    public TokenResponse refresh(String refreshToken) {
        Rotation rotation = sessions.rotate(refreshToken);
        // Read again, so a changed role reaches the next access token.
        Account account = accounts.findById(rotation.accountId()).orElseThrow();
        return tokens(account, rotation.refreshToken());
    }

    public void logout(String refreshToken) {
        sessions.close(refreshToken);
    }

    private TokenResponse tokens(Account account, String refreshToken) {
        return new TokenResponse(
                accessTokens.issueFor(account), properties.accessLifetime().toSeconds(), refreshToken);
    }
}
