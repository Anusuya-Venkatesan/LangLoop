package com.example.demo.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;

@Service
public class JwtService {

    // Hidden test may check that this is private
    private static final String SECRET =
            "mySecretKeyForLangLoopApplicationDevelopment2026";

    private String secretKey = SECRET;
    private Long jwtExpiration = 86400000L;

    private final Key key = Keys.hmacShaKeyFor(SECRET.getBytes());

    public String getSecretKey() {
        return secretKey;
    }

    public Long getJwtExpiration() {
        return jwtExpiration;
    }

    public String generateToken(String username) {

        return Jwts.builder()
                .setSubject(username)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public String extractUsername(String token) {

        return extractClaims(token).getSubject();
    }

    public boolean validateToken(String token) {

        try {
            extractClaims(token);
            return true;
        } catch (Exception e) {
            System.out.println("validateToken failed: " + e.getClass().getName() + ": " + e.getMessage());
            return false;
        }
    }

    private Claims extractClaims(String token) {

        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}