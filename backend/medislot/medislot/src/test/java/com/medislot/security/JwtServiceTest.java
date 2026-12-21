package com.medislot.security;

import com.medislot.entity.User;
import com.medislot.entity.enums.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class JwtServiceTest {
    private static final String SECRET = "unit-test-secret-unit-test-secret-1234";
    private static final Instant T0 = Instant.parse("2026-01-01T10:00:00Z");

    private JwtService service(String secret, Instant now) {
        return new JwtService(secret, 120, Clock.fixed(now, ZoneOffset.UTC));
    }

    private User doctor() {
        User u = new User();
        u.setId(5L);
        u.setRole(Role.DOCTOR);
        return u;
    }

    @Test
    void tokenCarriesSubjectRoleAndProfileId() {
        JwtService jwt = service(SECRET, T0);
        Claims c = jwt.parse(jwt.generate(doctor(), 9L));
        assertEquals("5", c.getSubject());
        assertEquals("DOCTOR", c.get("role", String.class));
        assertEquals(9L, ((Number) c.get("pid")).longValue());
    }

    @Test
    void expiredTokenIsRejected() {
        String token = service(SECRET, T0).generate(doctor(), 9L);
        JwtService later = service(SECRET, T0.plus(Duration.ofMinutes(121)));
        assertThrows(ExpiredJwtException.class, () -> later.parse(token));
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService jwt = service(SECRET, T0);
        String token = jwt.generate(doctor(), 9L);
        String broken = token.substring(0, token.length() - 4) + "abcd";
        assertThrows(JwtException.class, () -> jwt.parse(broken));
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        String token = service("another-secret-another-secret-another-1", T0).generate(doctor(), 9L);
        assertThrows(JwtException.class, () -> service(SECRET, T0).parse(token));
    }

    @Test
    void shortSecretFailsAtStartup() {
        assertThrows(IllegalStateException.class, () -> service("too-short", T0));
    }
}
