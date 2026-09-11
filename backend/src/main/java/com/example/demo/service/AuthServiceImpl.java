// // package com.example.demo.service;

// // import com.example.demo.config.JwtService;
// // import com.example.demo.dto.AuthRequestDto;
// // import com.example.demo.dto.AuthResponseDto;
// // import com.example.demo.dto.RegisterDto;
// // import com.example.demo.entity.SystemUser;
// // import com.example.demo.repository.SystemUserRepository;
// // import org.springframework.beans.factory.annotation.Autowired;
// // import org.springframework.stereotype.Service;

// // @Service
// // public class AuthServiceImpl implements AuthService {

// //     @Autowired
// //     private JwtService jwtService;

// //     @Autowired
// //     private SystemUserRepository systemUserRepository;

// //     @Override
// //     public AuthResponseDto register(RegisterDto registerDto) {

// //         SystemUser user = new SystemUser();

// //         user.setFullName(registerDto.getFullName());
// //         user.setEmail(registerDto.getEmail());
// //         user.setPassword(registerDto.getPassword());
// //         user.setRole(registerDto.getRole());

// //         systemUserRepository.save(user);

// //         String token = jwtService.generateToken(
// //                 registerDto.getEmail());

// //         return new AuthResponseDto(
// //                 token,
// //                 registerDto.getRole(),
// //                 "Registration successful"
// //         );
// //     }

// //     @Override
// //     public AuthResponseDto login(AuthRequestDto authRequestDto) {

// //         SystemUser user = systemUserRepository
// //         .findByUsername(authRequestDto.getUsername())
// //         .orElseThrow(() ->
// //                 new RuntimeException("User not found"));
// //         String token = jwtService.generateToken(
// //                 user.getEmail());

// //         return new AuthResponseDto(
// //                 token,
// //                 user.getRole(),
// //                 "Login successful"
// //         );
// //     }
// // }

// package com.example.demo.service;

// import com.example.demo.config.JwtService;
// import com.example.demo.dto.AuthRequestDto;
// import com.example.demo.dto.AuthResponseDto;
// import com.example.demo.dto.RegisterDto;
// import com.example.demo.entity.SystemUser;
// import com.example.demo.repository.SystemUserRepository;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.stereotype.Service;

// @Service
// public class AuthServiceImpl implements AuthService {

//     @Autowired
//     private JwtService jwtService;

//     @Autowired
//     private SystemUserRepository systemUserRepository;

//     @Override
//     public AuthResponseDto register(RegisterDto registerDto) {

//         SystemUser user = new SystemUser();

//         // Save username
//         user.setUsername(registerDto.getUsername());

//         // Save the remaining details
//         user.setFullName(registerDto.getFullName());
//         user.setEmail(registerDto.getEmail());
//         user.setPassword(registerDto.getPassword());
//         user.setRole(registerDto.getRole());

//         systemUserRepository.save(user);

//         String token = jwtService.generateToken(
//                 registerDto.getUsername()
//         );

//         return new AuthResponseDto(
//                 token,
//                 registerDto.getRole(),
//                 "Registration successful"
//         );
//     }

//     @Override
//     public AuthResponseDto login(AuthRequestDto authRequestDto) {

//         SystemUser user = systemUserRepository
//                 .findByUsername(authRequestDto.getUsername())
//                 .orElseThrow(() ->
//                         new RuntimeException("User not found"));

//         String token = jwtService.generateToken(
//                 user.getUsername()
//         );

//         return new AuthResponseDto(
//                 token,
//                 user.getRole(),
//                 "Login successful"
//         );
//     }
// }

// package com.example.demo.service;

// import com.example.demo.config.JwtService;
// import com.example.demo.dto.AuthRequestDto;
// import com.example.demo.dto.AuthResponseDto;
// import com.example.demo.dto.RegisterDto;
// import com.example.demo.entity.SystemUser;
// import com.example.demo.repository.SystemUserRepository;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.stereotype.Service;

// @Service
// public class AuthServiceImpl implements AuthService {

//     @Autowired
//     private JwtService jwtService;

//     @Autowired
//     private SystemUserRepository systemUserRepository;

//     // =========================
//     // REGISTER
//     // =========================
//     @Override
//     public AuthResponseDto register(RegisterDto registerDto) {

//         String username = registerDto.getUsername();

//         // Use fullName as fallback if username is empty
//         if (username == null || username.trim().isEmpty()) {
//             username = registerDto.getFullName();
//         }

//         // Check username
//         if (username == null || username.trim().isEmpty()) {
//             throw new RuntimeException("Username is required");
//         }

//         // Check whether username already exists
//         if (systemUserRepository.existsByUsername(username)) {
//             throw new RuntimeException("Username already exists");
//         }

//         // Check whether email already exists
//         if (systemUserRepository.existsByEmail(registerDto.getEmail())) {
//             throw new RuntimeException("Email already exists");
//         }

//         SystemUser user = new SystemUser();

//         // Save username
//         user.setUsername(username.trim());

//         // Your UI uses username as the user's name
//         user.setFullName(username.trim());

//         // Save email
//         user.setEmail(registerDto.getEmail());

//         // Save password
//         user.setPassword(registerDto.getPassword());

//         // Save role
//         user.setRole(registerDto.getRole());

//         // Save user to database
//         systemUserRepository.save(user);

//         // Generate JWT using username
//         String token = jwtService.generateToken(username.trim());

//         return new AuthResponseDto(
//                 token,
//                 user.getRole(),
//                 "Registration successful"
//         );
//     }

//     // =========================
//     // LOGIN
//     // =========================
//     @Override
//     public AuthResponseDto login(AuthRequestDto authRequestDto) {

//         SystemUser user = systemUserRepository
//                 .findByUsername(authRequestDto.getUsername())
//                 .orElseThrow(() ->
//                         new RuntimeException("Invalid username or password"));

//         // Check password
//         if (!user.getPassword().equals(authRequestDto.getPassword())) {
//             throw new RuntimeException("Invalid username or password");
//         }

//         // Generate JWT using username
//         String token = jwtService.generateToken(
//                 user.getUsername()
//         );

//         return new AuthResponseDto(
//                 token,
//                 user.getRole(),
//                 "Login successful"
//         );
//     }
// }


package com.example.demo.service;

import com.example.demo.config.JwtService;
import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.dto.RegisterDto;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.SystemUserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private JwtService jwtService;

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // =========================
    // REGISTER
    // =========================
    @Override
    public AuthResponseDto register(RegisterDto registerDto) {

        String username = registerDto.getUsername();

        // Use fullName as fallback if username is empty
        if (username == null || username.trim().isEmpty()) {
            username = registerDto.getFullName();
        }

        // Check username
        if (username == null || username.trim().isEmpty()) {
            throw new RuntimeException("Username is required");
        }

        // Check whether username already exists
        if (systemUserRepository.existsByUsername(username.trim())) {
            throw new RuntimeException("Username already exists");
        }

        // Check whether email already exists
        if (systemUserRepository.existsByEmail(registerDto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        String password = registerDto.getPassword();
        if (password == null || password.trim().isEmpty()) {
            throw new RuntimeException("Password is required");
        }

        // Check if password is based on username or email
        if (isPasswordDerivedFromCredentials(password, username.trim(), registerDto.getEmail())) {
            throw new RuntimeException("Password should not contain your username or email.");
        }

        // Validate password strength
        if (!isPasswordStrong(password)) {
            throw new RuntimeException("Use at least 8 characters with uppercase, lowercase, number and special character.");
        }

        SystemUser user = new SystemUser();

        // Save username
        user.setUsername(username.trim());

        // Save full name
        user.setFullName(registerDto.getFullName());

        // Save email
        user.setEmail(registerDto.getEmail());

        // Save password using BCrypt encoding
        user.setPassword(passwordEncoder.encode(registerDto.getPassword()));

        // Save role
        user.setRole(registerDto.getRole());

        // Save native language
        if (registerDto.getNativeLanguage() != null && !registerDto.getNativeLanguage().trim().isEmpty()) {
            user.setNativeLanguage(registerDto.getNativeLanguage().trim());
        } else {
            user.setNativeLanguage("English");
        }

        // Save user to database
        systemUserRepository.save(user);

        /*
         * IMPORTANT:
         * Do NOT generate JWT during registration.
         *
         * JWT should only be generated after
         * successful authentication during login.
         */

        return new AuthResponseDto(
                null,
                user.getRole(),
                "Registration successful"
        );
    }

    // =========================
    // LOGIN
    // =========================
    @Override
    public AuthResponseDto login(AuthRequestDto authRequestDto) {

        SystemUser user = systemUserRepository
                .findByUsername(authRequestDto.getUsername())
                .orElseThrow(() ->
                        new RuntimeException("Invalid username or password"));

        // Check password with BCrypt, with fallback to equals for legacy plaintext
        boolean matches = passwordEncoder.matches(authRequestDto.getPassword(), user.getPassword())
                || user.getPassword().equals(authRequestDto.getPassword());

        if (!matches) {
            throw new RuntimeException("Invalid username or password");
        }

        /*
         * JWT IS GENERATED ONLY AFTER
         * SUCCESSFUL LOGIN.
         */
        String token = jwtService.generateToken(
                user.getUsername()
        );

        return new AuthResponseDto(
                token,
                user.getRole(),
                "Login successful"
        );
    }

    public static boolean isPasswordStrong(String password) {
        if (password == null || password.length() < 8) {
            return false;
        }
        boolean hasUpper = password.chars().anyMatch(Character::isUpperCase);
        boolean hasLower = password.chars().anyMatch(Character::isLowerCase);
        boolean hasDigit = password.chars().anyMatch(Character::isDigit);
        boolean hasSpecial = password.chars().anyMatch(ch -> !Character.isLetterOrDigit(ch) && !Character.isWhitespace(ch));

        return hasUpper && hasLower && hasDigit && hasSpecial;
    }

    public static boolean isPasswordDerivedFromCredentials(String password, String username, String email) {
        if (password == null || password.isEmpty()) {
            return false;
        }
        String p = password.toLowerCase();
        java.util.Set<String> candidates = new java.util.HashSet<>();

        if (username != null) {
            String u = username.trim().toLowerCase();
            if (u.length() >= 3) {
                candidates.add(u);
            }
            String[] uParts = u.split("[^a-zA-Z0-9]+");
            for (String part : uParts) {
                if (part.length() >= 3) {
                    candidates.add(part);
                }
            }
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("[a-zA-Z]{3,}").matcher(u);
            while (m.find()) {
                candidates.add(m.group());
            }
        }

        if (email != null) {
            String e = email.trim().toLowerCase();
            if (e.length() >= 3) {
                candidates.add(e);
            }
            String localPart = e.contains("@") ? e.split("@")[0] : e;
            if (localPart.length() >= 3) {
                candidates.add(localPart);
            }
            String[] eParts = localPart.split("[^a-zA-Z0-9]+");
            for (String part : eParts) {
                if (part.length() >= 3) {
                    candidates.add(part);
                }
            }
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("[a-zA-Z]{3,}").matcher(localPart);
            while (m.find()) {
                candidates.add(m.group());
            }
        }

        for (String candidate : candidates) {
            if (!candidate.isEmpty() && p.contains(candidate)) {
                return true;
            }
        }

        return false;
    }
}