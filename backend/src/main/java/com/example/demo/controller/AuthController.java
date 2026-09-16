// package com.example.demo.controller;

// import com.example.demo.dto.AuthRequestDto;
// import com.example.demo.dto.AuthResponseDto;
// import com.example.demo.dto.RegisterDto;
// import com.example.demo.service.AuthService;
// import jakarta.validation.Valid;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.*;

// @RestController
// @RequestMapping("/api/auth")
// @CrossOrigin("*")
// public class AuthController {

//     @Autowired
//     private AuthService authService;

//     @PostMapping("/register")
//     public ResponseEntity<AuthResponseDto> register(
//             @Valid @RequestBody RegisterDto registerDto) {

//         return ResponseEntity.ok(authService.register(registerDto));
//     }

//     @PostMapping("/login")
//     public ResponseEntity<AuthResponseDto> login(
//             @Valid @RequestBody AuthRequestDto authRequestDto) {

//         return ResponseEntity.ok(authService.login(authRequestDto));
//     }
// }




package com.example.demo.controller;

import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.dto.RegisterDto;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.SystemUserRepository;
import com.example.demo.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin("*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private SystemUserRepository systemUserRepository;

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDto> register(
            @Valid @RequestBody RegisterDto registerDto) {

        return ResponseEntity.ok(authService.register(registerDto));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(
            @Valid @RequestBody AuthRequestDto authRequestDto) {

        return ResponseEntity.ok(authService.login(authRequestDto));
    }

    /**
     * Returns ALL registered linguist users for admin assignment.
     * Passwords and other sensitive fields are intentionally not returned.
     */
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/linguists")
    public ResponseEntity<List<Map<String, Object>>> getAllLinguists() {
        List<Map<String, Object>> linguists = systemUserRepository
                .findByRoleIgnoreCase("LINGUIST")
                .stream()
                .map(this::toLinguistResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(linguists);
    }

    private Map<String, Object> toLinguistResponse(SystemUser user) {
        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("fullName", user.getFullName());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        return response;
    }
}
