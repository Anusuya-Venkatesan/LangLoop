package com.example.demo.controller;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.service.LanguageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/languages")
@CrossOrigin(origins = "*")
public class LanguageController {

    @Autowired
    private LanguageService languageService;

    @PreAuthorize("hasAnyRole('LINGUIST', 'ADMIN', 'LEARNER')")
    @GetMapping
    public ResponseEntity<List<LanguageTrack>> getLanguages() {
        return ResponseEntity.ok(languageService.getAllLanguages());
    }

    @PreAuthorize("hasAnyRole('LINGUIST', 'ADMIN')")
    @PostMapping
    public ResponseEntity<LanguageTrack> addLanguage(
            @RequestBody LanguageTrack languageTrack) {
        return ResponseEntity.ok(languageService.addLanguage(languageTrack));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{trackId}/assign/{linguistId}")
    public ResponseEntity<LanguageTrack> assignLinguist(
            @PathVariable Long trackId,
            @PathVariable Long linguistId) {
        return ResponseEntity.ok(languageService.assignLinguist(trackId, linguistId));
    }

    @PreAuthorize("hasAnyRole('LEARNER', 'ADMIN', 'LINGUIST')")
    @PostMapping("/{trackId}/enroll")
    public ResponseEntity<LanguageTrack> enrollInTrack(
            @PathVariable Long trackId,
            org.springframework.security.core.Authentication authentication) {
        String username = (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser"))
                ? authentication.getName()
                : "learner";
        return ResponseEntity.ok(languageService.enrollLearner(trackId, username));
    }

    @PreAuthorize("hasAnyRole('LEARNER', 'ADMIN', 'LINGUIST')")
    @PostMapping("/enroll/{trackId}")
    public ResponseEntity<LanguageTrack> enrollInTrackAlias(
            @PathVariable Long trackId,
            org.springframework.security.core.Authentication authentication) {
        String username = (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser"))
                ? authentication.getName()
                : "learner";
        return ResponseEntity.ok(languageService.enrollLearner(trackId, username));
    }

    @PreAuthorize("hasAnyRole('LEARNER', 'ADMIN', 'LINGUIST')")
    @PostMapping("/enroll")
    public ResponseEntity<LanguageTrack> enrollLanguage(
            @RequestBody java.util.Map<String, Object> body,
            org.springframework.security.core.Authentication authentication) {
        String username = (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser"))
                ? authentication.getName()
                : "learner";

        if (body != null) {
            if (body.containsKey("trackId") && body.get("trackId") != null) {
                Long trackId = Long.valueOf(body.get("trackId").toString());
                return ResponseEntity.ok(languageService.enrollLearner(trackId, username));
            } else if (body.containsKey("languageName") || body.containsKey("name")) {
                String name = (String) (body.get("languageName") != null ? body.get("languageName") : body.get("name"));
                String level = (String) body.get("level");
                return ResponseEntity.ok(languageService.enrollLearnerByLanguageName(name, level, username));
            }
        }
        return ResponseEntity.badRequest().build();
    }

    @PreAuthorize("hasAnyRole('LEARNER', 'ADMIN', 'LINGUIST')")
    @GetMapping("/enrolled")
    public ResponseEntity<List<LanguageTrack>> getEnrolledLanguages(
            org.springframework.security.core.Authentication authentication) {
        String username = (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser"))
                ? authentication.getName()
                : "learner";
        return ResponseEntity.ok(languageService.getEnrolledLanguages(username));
    }

    @PreAuthorize("hasAnyRole('LEARNER', 'ADMIN', 'LINGUIST')")
    @GetMapping("/my")
    public ResponseEntity<List<LanguageTrack>> getMyLanguages(
            org.springframework.security.core.Authentication authentication) {
        String username = (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser"))
                ? authentication.getName()
                : "learner";
        return ResponseEntity.ok(languageService.getEnrolledLanguages(username));
    }

    @PreAuthorize("hasAnyRole('LEARNER', 'ADMIN', 'LINGUIST')")
    @GetMapping("/current")
    public ResponseEntity<java.util.Map<String, String>> getCurrentLearningLanguage(
            org.springframework.security.core.Authentication authentication) {
        String username = (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser"))
                ? authentication.getName()
                : "learner";
        String lang = languageService.getCurrentLearningLanguage(username);
        java.util.Map<String, String> response = new java.util.HashMap<>();
        response.put("currentLearningLanguage", lang != null ? lang : "");
        response.put("learningLanguage", lang != null ? lang : "");
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('LEARNER', 'ADMIN', 'LINGUIST')")
    @PostMapping("/current")
    public ResponseEntity<java.util.Map<String, String>> setCurrentLearningLanguage(
            @RequestBody java.util.Map<String, String> body,
            org.springframework.security.core.Authentication authentication) {
        String username = (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser"))
                ? authentication.getName()
                : "learner";
        String langName = body != null
                ? (body.get("currentLearningLanguage") != null ? body.get("currentLearningLanguage") : body.get("languageName") != null ? body.get("languageName") : body.get("language"))
                : null;
        if (langName != null && !langName.trim().isEmpty()) {
            languageService.setCurrentLearningLanguage(username, langName.trim());
        }
        java.util.Map<String, String> response = new java.util.HashMap<>();
        response.put("currentLearningLanguage", languageService.getCurrentLearningLanguage(username));
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('LEARNER', 'ADMIN', 'LINGUIST')")
    @DeleteMapping("/{trackId}/enroll")
    public ResponseEntity<Void> unenrollTrack(
            @PathVariable Long trackId,
            org.springframework.security.core.Authentication authentication) {
        String username = (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser"))
                ? authentication.getName()
                : "learner";
        languageService.unenrollLearner(trackId, username);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasAnyRole('LEARNER', 'ADMIN', 'LINGUIST')")
    @PostMapping("/{trackId}/unenroll")
    public ResponseEntity<Void> unenrollTrackPost(
            @PathVariable Long trackId,
            org.springframework.security.core.Authentication authentication) {
        String username = (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser"))
                ? authentication.getName()
                : "learner";
        languageService.unenrollLearner(trackId, username);
        return ResponseEntity.noContent().build();
    }
}