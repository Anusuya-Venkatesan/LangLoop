package com.example.demo.service;

import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.dto.RegisterDto;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {

    @Override
    public AuthResponseDto register(RegisterDto registerDto) {

        // TODO: Add registration logic here

        return new AuthResponseDto(
                "Registration successful"
        );
    }

    @Override
    public AuthResponseDto login(AuthRequestDto authRequestDto) {

        // TODO: Add login logic here

        return new AuthResponseDto(
                "Login successful"
        );
    }
}