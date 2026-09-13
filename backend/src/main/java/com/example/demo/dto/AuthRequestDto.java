package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;

public class AuthRequestDto {

    @NotBlank
    private String username;

    @NotBlank
    private String password;

    public AuthRequestDto() {
    }

    public AuthRequestDto(String username, String password) {
        this.username = username;
        this.password = password;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public void setUsernameOrEmail(String usernameOrEmail) {
        if (this.username == null || this.username.trim().isEmpty()) {
            this.username = usernameOrEmail;
        }
    }

    public String getUsernameOrEmail() {
        return this.username;
    }

    public void setEmail(String email) {
        if (this.username == null || this.username.trim().isEmpty()) {
            this.username = email;
        }
    }

    public String getEmail() {
        return this.username;
    }
}