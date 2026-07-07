package com.example.demo.service;

import com.example.demo.entity.LanguageTrack;

import java.util.List;

public interface LanguageService {

    List<LanguageTrack> getAllLanguages();

    LanguageTrack getLanguageById(Long id);

    LanguageTrack saveLanguage(LanguageTrack language);

    LanguageTrack updateLanguage(Long id, LanguageTrack language);

    void deleteLanguage(Long id);

}