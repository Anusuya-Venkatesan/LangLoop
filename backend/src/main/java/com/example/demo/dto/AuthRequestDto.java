// package com.example.demo.dto;

// import jakarta.validation.constraints.Email;
// import jakarta.validation.constraints.NotBlank;

// public class AuthRequestDto {

//     @Email
//     @NotBlank
//     private String email;

//     @NotBlank
//     private String password;

//     public AuthRequestDto() {
//     }

//     public AuthRequestDto(String email, String password) {
//         this.email = email;
//         this.password = password;
//     }

//     public String getEmail() {
//         return email;
//     }

//     public void setEmail(String email) {
//         this.email = email;
//     }

//     public String getPassword() {
//         return password;
//     }

//     public void setPassword(String password) {
//         this.password = password;
//     }
// }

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
}