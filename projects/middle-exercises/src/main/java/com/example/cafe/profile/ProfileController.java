package com.example.cafe.profile;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/profile")
class ProfileController {

    private final JdbcClient jdbc;

    ProfileController(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region profile
    /** Nobody registers here. The first visit with a valid token creates the row, even when two come at once. */
    @GetMapping
    Profile get(@AuthenticationPrincipal Jwt user) {
        jdbc.sql("INSERT INTO profile (user_id) VALUES (?) ON CONFLICT DO NOTHING").param(user.getSubject()).update();
        return jdbc.sql("SELECT user_id, nickname FROM profile WHERE user_id = ?")
                .param(user.getSubject())
                .query(Profile.class)
                .single();
    }

    /** The id comes from the token, never from the request, so nobody can change another profile. */
    @PutMapping
    Profile rename(@AuthenticationPrincipal Jwt user, @Valid @RequestBody RenameRequest request) {
        return jdbc.sql("""
                INSERT INTO profile (user_id, nickname) VALUES (?, ?)
                ON CONFLICT (user_id) DO UPDATE SET nickname = excluded.nickname
                RETURNING user_id, nickname
                """).params(user.getSubject(), request.nickname()).query(Profile.class).single();
    }
    // #endregion profile

    record Profile(String userId, String nickname) {
    }

    record RenameRequest(@NotBlank @Size(max = 50) String nickname) {
    }
}
