package com.example.demo.service;

import com.example.demo.config.JwtService;
import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.dto.RegisterDto;
import com.example.demo.entity.SystemUser;
import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.LearnerLanguage;
import com.example.demo.repository.LanguageTrackRepository;
import com.example.demo.repository.LearnerLanguageRepository;
import com.example.demo.repository.SystemUserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private JwtService jwtService;

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private LanguageTrackRepository languageTrackRepository;

    @Autowired
    private LearnerLanguageRepository learnerLanguageRepository;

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

        // Save learning language
        String learningLang = "English";
        if (registerDto.getLearningLanguage() != null && !registerDto.getLearningLanguage().trim().isEmpty()) {
            learningLang = registerDto.getLearningLanguage().trim();
        }
        user.setLearningLanguage(learningLang);

        // Save user to database
        systemUserRepository.save(user);

        // If LEARNER, auto-enroll in the initial learning language track
        if (user.getRole() == null || user.getRole().toUpperCase().contains("LEARNER")) {
            final String langToEnroll = learningLang;
            List<LanguageTrack> matched = languageTrackRepository.findByLanguageName(langToEnroll);
            if (!matched.isEmpty()) {
                LanguageTrack track = matched.get(0);
                if (!learnerLanguageRepository.existsByLearnerAndLanguageTrack(user, track)) {
                    LearnerLanguage ll = new LearnerLanguage(user, track);
                    learnerLanguageRepository.save(ll);
                }
            }
        }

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

        if (authRequestDto == null) {
            throw new RuntimeException("Invalid username or password");
        }

        String rawIdentifier = authRequestDto.getUsername();
        String rawPassword = authRequestDto.getPassword();

        if (rawIdentifier == null || rawIdentifier.trim().isEmpty() ||
                rawPassword == null || rawPassword.isEmpty()) {
            throw new RuntimeException("Invalid username or password");
        }

        String identifier = rawIdentifier.trim();

        // Support login by username or email
        SystemUser user = systemUserRepository.findByUsername(identifier)
                .or(() -> systemUserRepository.findByEmail(identifier))
                .or(() -> systemUserRepository.findByUsernameIgnoreCase(identifier))
                .or(() -> systemUserRepository.findByEmailIgnoreCase(identifier))
                .orElseThrow(() ->
                        new RuntimeException("Invalid username or password"));

        // BCrypt password verification
        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }

        /*
         * JWT IS GENERATED ONLY AFTER
         * SUCCESSFUL LOGIN.
         */
        String token;
        try {
            token = jwtService.generateToken(user.getUsername());
        } catch (Exception e) {
            throw new RuntimeException("Authentication service error: " + e.getMessage());
        }

        AuthResponseDto response = new AuthResponseDto(
                token,
                user.getRole(),
                "Login successful"
        );
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setNativeLanguage(user.getNativeLanguage());
        response.setLearningLanguage(user.getLearningLanguage());

        List<String> enrolled = user.getEnrolledLanguages().stream()
                .map(LanguageTrack::getLanguageName)
                .distinct()
                .collect(Collectors.toList());
        response.setEnrolledLanguages(enrolled);

        return response;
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
}