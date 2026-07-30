package com.example.demo.service;

import com.example.demo.config.JwtService;
import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.dto.RegisterDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private JwtService jwtService;

    @Override
    public AuthResponseDto register(RegisterDto registerDto) {

        String token = jwtService.generateToken(
                registerDto.getEmail());

        return new AuthResponseDto(
                token,
                registerDto.getRole(),
                "Registration successful"
        );
    }

    @Override
    public AuthResponseDto login(AuthRequestDto authRequestDto) {

        String token = jwtService.generateToken(
                authRequestDto.getEmail());

        return new AuthResponseDto(
                token,
                "LINGUIST",   // change USER to LINGUIST for testing
                "Login successful"
        );
    }
}