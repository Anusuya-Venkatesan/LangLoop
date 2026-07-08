package com.example.demo.controller;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.service.LanguageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/languages")
@CrossOrigin("*")
public class LanguageController {

    @Autowired
    private LanguageService languageService;

    @GetMapping
    public ResponseEntity<List<LanguageTrack>> getLanguages() {
        return ResponseEntity.ok(languageService.getAllLanguages());
    }

    @PostMapping
    public ResponseEntity<LanguageTrack> addLanguage(
            @RequestBody LanguageTrack languageTrack) {

        return ResponseEntity.ok(languageService.addLanguage(languageTrack));
    }
}