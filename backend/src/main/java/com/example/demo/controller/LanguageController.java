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

    @PreAuthorize("hasAnyRole('LINGUIST', 'ADMIN')")
    @PostMapping("/{trackId}/assign/{linguistId}")
    public ResponseEntity<LanguageTrack> assignLinguist(
            @PathVariable Long trackId,
            @PathVariable Long linguistId) {
        return ResponseEntity.ok(languageService.assignLinguist(trackId, linguistId));
    }
}