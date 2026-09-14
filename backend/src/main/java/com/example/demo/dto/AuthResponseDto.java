package com.example.demo.dto;

public class AuthResponseDto {

    private String token;
    private String role;
    private String message;
    private String username;
    private String email;
    private String nativeLanguage;
    private String learningLanguage;
    private java.util.List<String> enrolledLanguages;

    public AuthResponseDto() {
    }

    public AuthResponseDto(String token, String role, String message) {
        this.token = token;
        this.role = role;
        this.message = message;
    }

    public AuthResponseDto(String token, String role, String message, String username, String email, String nativeLanguage) {
        this.token = token;
        this.role = role;
        this.message = message;
        this.username = username;
        this.email = email;
        this.nativeLanguage = nativeLanguage;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getNativeLanguage() {
        return nativeLanguage;
    }

    public void setNativeLanguage(String nativeLanguage) {
        this.nativeLanguage = nativeLanguage;
    }

    public String getLearningLanguage() {
        return learningLanguage;
    }

    public void setLearningLanguage(String learningLanguage) {
        this.learningLanguage = learningLanguage;
    }

    public java.util.List<String> getEnrolledLanguages() {
        return enrolledLanguages;
    }

    public void setEnrolledLanguages(java.util.List<String> enrolledLanguages) {
        this.enrolledLanguages = enrolledLanguages;
    }
}