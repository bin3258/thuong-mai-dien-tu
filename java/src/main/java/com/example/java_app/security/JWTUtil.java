package com.example.java_app.security;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.auth0.jwt.interfaces.JWTVerifier;
import com.example.java_app.config.AppConstants;

@Component
public class JWTUtil {

    @Value("${jwt.secret}")
    private String secret;

    private static final String ISSUER = "Event Scheduler";

    /* ================= TOKEN USER ================= */
    public String generateToken(String email) {
        return JWT.create()
                .withSubject(email)
                .withClaim("roles", List.of("ROLE_USER"))
                .withIssuer(ISSUER)
                .withIssuedAt(new Date())
                .withExpiresAt(
                        new Date(System.currentTimeMillis()
                                + AppConstants.JWT_TOKEN_VALIDITY * 1000))
                .sign(Algorithm.HMAC256(secret));
    }

    /* ================= TOKEN ADMIN (CÓ ROLE) ================= */
    public String generateToken(UserDetails userDetails) {

        List<String> roles = userDetails.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        return JWT.create()
                .withSubject(userDetails.getUsername())
                .withClaim("roles", roles)
                .withIssuer(ISSUER)
                .withIssuedAt(new Date())
                .withExpiresAt(
                        new Date(System.currentTimeMillis()
                                + AppConstants.JWT_TOKEN_VALIDITY * 1000))
                .sign(Algorithm.HMAC256(secret));
    }

    /* ================= VERIFY JWT ================= */
    public DecodedJWT verify(String token) throws JWTVerificationException {

        JWTVerifier verifier = JWT.require(Algorithm.HMAC256(secret))
                .withIssuer(ISSUER)
                .build();

        return verifier.verify(token);
    }
}
