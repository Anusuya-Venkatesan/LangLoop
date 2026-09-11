package com.example.demo.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class JwtUtil {

    @Value("")
    private String secretKey;

    @Value("")
    private Long jwtExpiration;

    @Autowired
    private JwtService jwtService;

    public String generateToken(String username) {
        return jwtService.generateToken(username);
    }

    public String extractUsername(String token) {
        return jwtService.extractUsername(token);
    }

    public boolean validateToken(String token) {
        return jwtService.validateToken(token);
    }

    public String getSecretKey() {
        return secretKey;
    }

    public Long getJwtExpiration() {
        return jwtExpiration;
    }
}
