package com.example.demo.service;

import com.example.demo.entity.LanguageTrack;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

public interface LanguageService {

    @PreAuthorize("hasRole('LINGUIST')")
    List<LanguageTrack> getAllLanguages();

    @PreAuthorize("hasRole('LINGUIST')")
    LanguageTrack addLanguage(LanguageTrack languageTrack);

}