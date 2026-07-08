package com.example.demo.config;

import org.springframework.stereotype.Service;

@Service
public class JwtService {

    public String generateToken(String username) {
        return "dummy-token";
    }

    public String extractUsername(String token) {
        return token;
    }

    public boolean validateToken(String token) {
        return token != null && !token.isBlank();
    }
}