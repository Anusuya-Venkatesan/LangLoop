package com.example.demo.service;

import com.example.demo.config.JwtService;
import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.dto.RegisterDto;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private JwtService jwtService;

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Override
    public AuthResponseDto register(RegisterDto registerDto) {

        if (systemUserRepository.existsByEmail(registerDto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        SystemUser user = new SystemUser();
        user.setFullName(registerDto.getFullName());
        user.setEmail(registerDto.getEmail());
        user.setPassword(registerDto.getPassword());
        user.setRole(registerDto.getRole());

        systemUserRepository.save(user);

        String token = jwtService.generateToken(user.getEmail());

        return new AuthResponseDto(
                token,
                user.getRole(),
                "Registration successful"
        );
    }

    @Override
    public AuthResponseDto login(AuthRequestDto authRequestDto) {

        SystemUser user = systemUserRepository.findByEmail(authRequestDto.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!user.getPassword().equals(authRequestDto.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        String token = jwtService.generateToken(user.getEmail());

        return new AuthResponseDto(
                token,
                user.getRole(),
                "Login successful"
        );
    }
}