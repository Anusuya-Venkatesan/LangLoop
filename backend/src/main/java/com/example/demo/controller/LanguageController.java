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
}